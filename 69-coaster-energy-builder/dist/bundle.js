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

  // ../tmp/pf-build-phaser-shim-bh5XX4/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-bh5XX4/phaser-global-shim.cjs"(exports, module) {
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
  var AudioManager = class {
    bgm = null;
    sfx = {};
    unlocked = false;
    muted = false;
    initialized = false;
    init(initialMuted = false) {
      if (this.initialized) return;
      this.initialized = true;
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/park_theme.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      const files = {
        click: { path: "assets/audio/sfx_click.wav", vol: 0.55 },
        launch: { path: "assets/audio/sfx_launch.wav", vol: 0.65 },
        dino_cheer: { path: "assets/audio/sfx_dino_cheer.wav", vol: 0.72 },
        stall_puff: { path: "assets/audio/sfx_stall_puff.wav", vol: 0.7 },
        fireworks: { path: "assets/audio/sfx_fireworks.wav", vol: 0.65 },
        unlock: { path: "assets/audio/sfx_unlock.wav", vol: 0.7 },
        loop_whoosh: { path: "assets/audio/sfx_loop_whoosh.wav", vol: 0.55 }
      };
      for (const [key, cfg] of Object.entries(files)) {
        this.sfx[key] = new import_howler.Howl({
          src: [cfg.path],
          volume: cfg.vol,
          preload: true
        });
      }
    }
    unlockAndStartBgm() {
      if (!this.initialized) this.init(this.muted);
      if (!this.unlocked) {
        this.unlocked = true;
        try {
          if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
            import_howler.Howler.ctx.resume().catch(() => {
            });
          }
        } catch {
        }
      }
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    play(name) {
      if (!this.unlocked || this.muted) return;
      const h = this.sfx[name];
      if (h) {
        try {
          h.play();
        } catch {
        }
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
      if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        try {
          this.bgm.play();
        } catch {
        }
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
  var audioManager = new AudioManager();

  // src/platform.ts
  var SAVE_KEY = "coaster_energy_builder_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedLevel: 1,
    unlockedPieces: ["hill", "dip"],
    bestScores: {},
    bestStars: {},
    muted: false
  };
  function validPiece(p) {
    return p === "hill" || p === "dip" || p === "loop" || p === "double_dip" || p === "steep_drop";
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const r = raw;
    const unlockedPieces = Array.isArray(r.unlockedPieces) ? Array.from(/* @__PURE__ */ new Set(["hill", "dip", ...r.unlockedPieces.filter(validPiece)])) : [...DEFAULT_SAVE.unlockedPieces];
    const bestScores = {};
    if (r.bestScores && typeof r.bestScores === "object") {
      for (const [k, v] of Object.entries(r.bestScores)) {
        const id = Number(k);
        if (Number.isFinite(id) && Number.isFinite(Number(v))) {
          bestScores[id] = Math.max(0, Number(v));
        }
      }
    }
    const bestStars = {};
    if (r.bestStars && typeof r.bestStars === "object") {
      for (const [k, v] of Object.entries(r.bestStars)) {
        const id = Number(k);
        if (Number.isFinite(id) && Number.isFinite(Number(v))) {
          bestStars[id] = Math.min(3, Math.max(0, Math.round(Number(v))));
        }
      }
    }
    return {
      schemaVersion: 1,
      unlockedLevel: Number.isFinite(r.unlockedLevel) ? Math.max(1, Math.min(5, Math.round(r.unlockedLevel))) : 1,
      unlockedPieces,
      bestScores,
      bestStars,
      muted: Boolean(r.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const result = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 800))
        ]);
        return sanitizeSave(result);
      } catch {
        return structuredClone(DEFAULT_SAVE);
      }
    }
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) return sanitizeSave(JSON.parse(raw));
    } catch {
      if (memoryFallback.has(SAVE_KEY)) {
        return sanitizeSave(memoryFallback.get(SAVE_KEY));
      }
    }
    return structuredClone(DEFAULT_SAVE);
  }
  async function saveGameData(data) {
    const clean = sanitizeSave(data);
    memoryFallback.set(SAVE_KEY, clean);
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      try {
        await storage.set(SAVE_KEY, clean);
        return;
      } catch {
      }
    }
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ [SAVE_KEY]: sanitizeSave(getSnapshot()) }), {
        intervalMs: 12e3
      });
    }
    return () => {
    };
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    saveData = null;
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 1804504);
      const label = this.add.text(width / 2, height / 2 - 20, "Loading Coaster Park...", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "32px",
        color: "#fff8dc",
        stroke: "#3b1d0a",
        strokeThickness: 6
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(width / 2, height / 2 + 28, 280, 18, 1002625).setStrokeStyle(3, 16777215);
      const barFill = this.add.rectangle(width / 2 - 136, height / 2 + 28, 4, 12, 16498468).setOrigin(0, 0.5);
      this.load.on("progress", (p) => {
        barFill.width = Math.max(4, 272 * p);
      });
      this.load.on("complete", () => {
        bg.destroy();
        label.destroy();
        barBg.destroy();
        barFill.destroy();
      });
      this.load.image("valley_bg", "assets/backgrounds/valley_bg.png");
      this.load.image("ferns_mid", "assets/backgrounds/ferns_mid.png");
      this.load.image("ground_tile", "assets/backgrounds/ground_tile.png");
      this.load.image("coaster_car", "assets/sprites/coaster_car.png");
      this.load.image("coaster_tail", "assets/sprites/coaster_tail.png");
      this.load.image("designer", "assets/sprites/designer.png");
      this.load.image("dino_bronto", "assets/sprites/dino_bronto.png");
      this.load.image("dino_trike", "assets/sprites/dino_trike.png");
      this.load.image("station_finish", "assets/sprites/station_finish.png");
      this.load.spritesheet("dino_bronto_cheer", "assets/sprites/dino_bronto_cheer_8x4.png", {
        frameWidth: 512,
        frameHeight: 512,
        endFrame: 26
      });
      this.load.spritesheet("dino_trike_cheer", "assets/sprites/dino_trike_cheer_8x4.png", {
        frameWidth: 512,
        frameHeight: 512,
        endFrame: 27
      });
    }
    create() {
      this.createParticleTextures();
      this.createAnimations();
      const fontsReady = typeof document !== "undefined" && document.fonts?.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 600))]) : Promise.resolve();
      Promise.all([loadSaveData(), fontsReady]).then(([save]) => {
        this.saveData = save;
        audioManager.init(save.muted);
        this.scene.start("GameScene", { saveData: this.saveData, showTitle: true });
      });
    }
    createParticleTextures() {
      if (!this.textures.exists("particle_puff")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillCircle(24, 24, 22);
        g.fillStyle(15067115, 0.9);
        g.fillCircle(20, 20, 14);
        g.generateTexture("particle_puff", 48, 48);
        g.destroy();
      }
      if (!this.textures.exists("particle_star")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        const cx = 16;
        const cy = 16;
        const pts = [];
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? 15 : 6;
          const a = i * Math.PI / 5 - Math.PI / 2;
          pts.push(new import_phaser.default.Math.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r));
        }
        g.fillPoints(pts, true);
        g.generateTexture("particle_star", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("particle_spark")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 7);
        g.generateTexture("particle_spark", 16, 16);
        g.destroy();
      }
    }
    createAnimations() {
      if (!this.anims.exists("bronto_cheer")) {
        this.anims.create({
          key: "bronto_cheer",
          frames: this.anims.generateFrameNumbers("dino_bronto_cheer", { start: 0, end: 24 }),
          frameRate: 12,
          repeat: 1
        });
      }
      if (!this.anims.exists("trike_cheer")) {
        this.anims.create({
          key: "trike_cheer",
          frames: this.anims.generateFrameNumbers("dino_trike_cheer", { start: 0, end: 25 }),
          frameRate: 12,
          repeat: 1
        });
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var WORLD_WIDTH = 1860;
  var GROUND_Y = 610;
  var PX_PER_METER = 10;
  var LIFT_START_X = 95;
  var LIFT_TOP_X = 270;
  var STATION_X = 1670;
  var STATION_HEIGHT_M = 4.5;
  var PIECE_LABELS = {
    hill: {
      label: "Camel Hill",
      short: "Hill",
      desc: "Smooth hill: converts KE back into PE",
      color: 3900150
    },
    dip: {
      label: "Speed Dip",
      short: "Dip",
      desc: "Deep trough: converts PE into high KE",
      color: 16096779
    },
    loop: {
      label: "Vertical Loop",
      short: "Loop",
      desc: "360\xB0 loop! Needs high KE to stay on track",
      color: 15680580
    },
    double_dip: {
      label: "Double Dip",
      short: "2\xD7 Dip",
      desc: "Twin airtime humps for huge thrill points",
      color: 9133302
    },
    steep_drop: {
      label: "Steep Drop",
      short: "Drop",
      desc: "Plunging drop for maximum kinetic surge",
      color: 1096065
    }
  };
  var LEVELS = [
    {
      id: 1,
      name: "1. Valley Warm-Up",
      subtitle: "Trade PE = mgh into KE = \xBDmv\xB2",
      tip: "Drag glowing handles! Keep hills below the golden energy line so the train reaches the station.",
      liftHeightM: 32,
      friction: 0.012,
      initialNodes: [
        { x: 560, yOffsetM: 7 },
        { x: 920, yOffsetM: 22 },
        { x: 1290, yOffsetM: 9 }
      ],
      dinos: [
        { id: "d1", kind: "bronto", x: 740, boostSpeed: 5.5, radius: 135 }
      ],
      unlockPiece: "loop",
      targetThrill: 450
    },
    {
      id: 2,
      name: "2. Dino Boost Ridge",
      subtitle: "Use Dino Cheer Speed Boosts!",
      tip: "Dip low near the friendly dinosaurs! Their roar cheer adds Kinetic Energy to clear taller hills.",
      liftHeightM: 30,
      friction: 0.014,
      initialNodes: [
        { x: 520, yOffsetM: 6 },
        { x: 840, yOffsetM: 28 },
        { x: 1160, yOffsetM: 8 },
        { x: 1410, yOffsetM: 18 }
      ],
      dinos: [
        { id: "d1", kind: "trike", x: 530, boostSpeed: 7.5, radius: 145 },
        { id: "d2", kind: "bronto", x: 1170, boostSpeed: 6.5, radius: 145 }
      ],
      unlockPiece: "double_dip",
      targetThrill: 650
    },
    {
      id: 3,
      name: "3. Loop-the-Loop!",
      subtitle: "Master Centripetal Kinetic Energy",
      tip: "Place a Vertical Loop in a low valley where KE = \xBDmv\xB2 is highest so the train never stalls upside-down!",
      liftHeightM: 38,
      friction: 0.013,
      initialNodes: [
        { x: 540, yOffsetM: 6 },
        { x: 860, yOffsetM: 7, loopRadius: 86 },
        { x: 1230, yOffsetM: 19 },
        { x: 1450, yOffsetM: 8 }
      ],
      dinos: [
        { id: "d1", kind: "bronto", x: 550, boostSpeed: 6, radius: 140 }
      ],
      unlockPiece: "steep_drop",
      requireLoop: true,
      targetThrill: 950
    },
    {
      id: 4,
      name: "4. Volcanic Plunge",
      subtitle: "High PE Drop & Friction Balance",
      tip: "Longer tracks lose more energy to thermal friction. Drop steeply into the loop and catch the Triceratops cheer!",
      liftHeightM: 42,
      friction: 0.016,
      initialNodes: [
        { x: 490, yOffsetM: 6 },
        { x: 780, yOffsetM: 6, loopRadius: 96 },
        { x: 1100, yOffsetM: 24 },
        { x: 1360, yOffsetM: 6 }
      ],
      dinos: [
        { id: "d1", kind: "trike", x: 1080, boostSpeed: 6.5, radius: 145 },
        { id: "d2", kind: "bronto", x: 1370, boostSpeed: 6, radius: 140 }
      ],
      requireLoop: true,
      targetThrill: 1200
    },
    {
      id: 5,
      name: "5. Grand Dino Coaster",
      subtitle: "Ultimate Energy Architect Challenge",
      tip: "Sculpt your dream mega-coaster! Combine drops, loops, and dino cheers for a record Thrill Score!",
      liftHeightM: 46,
      friction: 0.015,
      initialNodes: [
        { x: 470, yOffsetM: 6 },
        { x: 740, yOffsetM: 6, loopRadius: 98 },
        { x: 1040, yOffsetM: 23 },
        { x: 1270, yOffsetM: 6, loopRadius: 78 },
        { x: 1490, yOffsetM: 13 }
      ],
      dinos: [
        { id: "d1", kind: "bronto", x: 490, boostSpeed: 6.5, radius: 145 },
        { id: "d2", kind: "trike", x: 1050, boostSpeed: 7.5, radius: 145 }
      ],
      requireLoop: true,
      targetThrill: 1600
    }
  ];

  // src/trackPhysics.ts
  var GRAVITY = 9.81;
  var TRAIN_MASS = 1e3;
  var AIR_DRAG_COEFF = 42e-5;
  function yToMeters(y) {
    return Math.max(0, (GROUND_Y - y) / PX_PER_METER);
  }
  function metersToY(m) {
    return GROUND_Y - m * PX_PER_METER;
  }
  function catmullRom(p0, p1, p2, p3, t) {
    const t2 = t * t;
    const t3 = t2 * t;
    const x = 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3);
    const y = 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3);
    return { x, y };
  }
  function buildTrackSamples(liftHeightM, userNodes) {
    const sortedUser = [...userNodes].sort((a, b) => a.x - b.x);
    const liftStart = { x: LIFT_START_X, y: metersToY(4.5), loopRadius: 0 };
    const liftCrest = { x: LIFT_TOP_X, y: metersToY(liftHeightM), loopRadius: 0 };
    const stationEntry = { x: STATION_X - 95, y: metersToY(STATION_HEIGHT_M), loopRadius: 0 };
    const stationEnd = { x: STATION_X + 65, y: metersToY(STATION_HEIGHT_M), loopRadius: 0 };
    const anchors = [
      liftStart,
      liftCrest,
      ...sortedUser.map((n) => ({ x: n.x, y: n.y, loopRadius: n.loopRadius ?? 0 })),
      stationEntry,
      stationEnd
    ];
    const rawPoints = [];
    const liftSteps = 22;
    for (let i = 0; i <= liftSteps; i++) {
      const t = i / liftSteps;
      rawPoints.push({
        x: liftStart.x + (liftCrest.x - liftStart.x) * t,
        y: liftStart.y + (liftCrest.y - liftStart.y) * t,
        isLoop: false,
        loopRadius: 0,
        loopPhase: 0
      });
    }
    const splineNodes = anchors.slice(1, anchors.length - 1);
    for (let i = 0; i < splineNodes.length - 1; i++) {
      const p0 = splineNodes[Math.max(0, i - 1)];
      const p1 = splineNodes[i];
      const p2 = splineNodes[i + 1];
      const p3 = splineNodes[Math.min(splineNodes.length - 1, i + 2)];
      const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const steps = Math.max(18, Math.min(56, Math.round(dist / 7)));
      for (let s = 1; s <= steps; s++) {
        const t = s / steps;
        const pt = catmullRom(p0, p1, p2, p3, t);
        const clampedY = Math.min(GROUND_Y - 22, Math.max(55, pt.y));
        rawPoints.push({
          x: pt.x,
          y: clampedY,
          isLoop: false,
          loopRadius: 0,
          loopPhase: 0
        });
      }
      if (p2.loopRadius && p2.loopRadius >= 40) {
        const R = p2.loopRadius;
        const cx = p2.x;
        const cy = Math.max(55 + R, Math.min(GROUND_Y - 24, p2.y) - R);
        const loopSteps = 64;
        for (let k = 1; k <= loopSteps; k++) {
          const phase = k / loopSteps * Math.PI * 2;
          const theta = Math.PI / 2 - phase;
          const lx = cx + Math.cos(theta) * R + Math.sin(phase) * 4;
          const ly = cy + Math.sin(theta) * R;
          rawPoints.push({
            x: lx,
            y: Math.max(48, Math.min(GROUND_Y - 20, ly)),
            isLoop: true,
            loopRadius: R,
            loopPhase: phase
          });
        }
      }
    }
    const stationSteps = 16;
    for (let i = 1; i <= stationSteps; i++) {
      const t = i / stationSteps;
      rawPoints.push({
        x: stationEntry.x + (stationEnd.x - stationEntry.x) * t,
        y: stationEntry.y,
        isLoop: false,
        loopRadius: 0,
        loopPhase: 0
      });
    }
    const samples = [];
    let cumS = 0;
    for (let i = 0; i < rawPoints.length; i++) {
      const p = rawPoints[i];
      if (i > 0) {
        const prev = rawPoints[i - 1];
        const seg = Math.hypot(p.x - prev.x, p.y - prev.y);
        if (seg < 0.05) continue;
        cumS += seg;
      }
      samples.push({
        x: p.x,
        y: p.y,
        s: cumS,
        dx: 1,
        dy: 0,
        angle: 0,
        isLoop: p.isLoop,
        loopRadius: p.loopRadius,
        loopPhase: p.loopPhase
      });
    }
    for (let i = 0; i < samples.length; i++) {
      const prev = samples[Math.max(0, i - 1)];
      const next = samples[Math.min(samples.length - 1, i + 1)];
      const vx = next.x - prev.x;
      const vy = next.y - prev.y;
      const len = Math.hypot(vx, vy) || 1;
      samples[i].dx = vx / len;
      samples[i].dy = vy / len;
      samples[i].angle = Math.atan2(samples[i].dy, samples[i].dx);
    }
    return samples;
  }
  function sampleTrackAtS(samples, s) {
    if (samples.length === 0) {
      return { x: LIFT_TOP_X, y: GROUND_Y - 200, s: 0, dx: 1, dy: 0, angle: 0, isLoop: false, loopRadius: 0, loopPhase: 0 };
    }
    if (s <= 0) return samples[0];
    const last = samples[samples.length - 1];
    if (s >= last.s) return last;
    let lo = 0;
    let hi = samples.length - 1;
    while (lo + 1 < hi) {
      const mid = lo + hi >> 1;
      if (samples[mid].s <= s) lo = mid;
      else hi = mid;
    }
    const a = samples[lo];
    const b = samples[hi];
    const span = Math.max(1e-4, b.s - a.s);
    const t = (s - a.s) / span;
    let dAngle = b.angle - a.angle;
    while (dAngle > Math.PI) dAngle -= Math.PI * 2;
    while (dAngle < -Math.PI) dAngle += Math.PI * 2;
    return {
      x: a.x + (b.x - a.x) * t,
      y: a.y + (b.y - a.y) * t,
      s,
      dx: a.dx + (b.dx - a.dx) * t,
      dy: a.dy + (b.dy - a.dy) * t,
      angle: a.angle + dAngle * t,
      isLoop: a.isLoop || b.isLoop,
      loopRadius: a.isLoop ? a.loopRadius : b.loopRadius,
      loopPhase: a.loopPhase + (b.loopPhase - a.loopPhase) * t
    };
  }
  var CoasterPhysics = class {
    samples = [];
    s = 0;
    // current arc-length in pixels
    speedMs = 0;
    // tangential speed in m/s (can go negative when rolling backward)
    liftEndS = 0;
    totalLengthS = 0;
    inLiftPhase = true;
    rollingBack = false;
    rollBackTimer = 0;
    tippedOver = false;
    finished = false;
    stallReason = "";
    isLoopStall = false;
    // Energy tracking (kJ)
    initialEnergyKJ = 320;
    thermalKJ = 0;
    dinoBoostKJ = 0;
    // Thrill metrics
    peakSpeedMs = 0;
    maxHeightM = 0;
    loopsCleared = 0;
    dinoCheersCount = 0;
    hillCrestsCount = 0;
    friction = 0.012;
    dinos = [];
    triggeredDinos = /* @__PURE__ */ new Set();
    loopWhooshed = false;
    lastDy = 0;
    level = null;
    reset(samples, level) {
      this.samples = samples;
      this.level = level;
      this.friction = level.friction;
      this.dinos = level.dinos;
      this.triggeredDinos.clear();
      this.loopWhooshed = false;
      this.totalLengthS = samples.length > 0 ? samples[samples.length - 1].s : 1;
      const crestIdx = samples.findIndex((pt) => pt.x >= LIFT_TOP_X - 2);
      this.liftEndS = crestIdx >= 0 ? samples[crestIdx].s : 0;
      this.s = Math.max(0, this.liftEndS * 0.45);
      this.speedMs = 13.5;
      this.inLiftPhase = true;
      this.rollingBack = false;
      this.rollBackTimer = 0;
      this.tippedOver = false;
      this.finished = false;
      this.stallReason = "";
      this.isLoopStall = false;
      const crestY = crestIdx >= 0 ? samples[crestIdx].y : metersToY(level.liftHeightM);
      const crestH = yToMeters(crestY);
      const releaseSpeed = 4.2;
      this.initialEnergyKJ = (TRAIN_MASS * GRAVITY * crestH + 0.5 * TRAIN_MASS * releaseSpeed * releaseSpeed) / 1e3;
      this.thermalKJ = 0;
      this.dinoBoostKJ = 0;
      this.peakSpeedMs = releaseSpeed;
      this.maxHeightM = crestH;
      this.loopsCleared = 0;
      this.dinoCheersCount = 0;
      this.hillCrestsCount = 0;
      this.lastDy = 0;
    }
    getEnergySnapshot() {
      const sample = sampleTrackAtS(this.samples, this.s);
      const h = yToMeters(sample.y);
      const v = Math.abs(this.speedMs);
      const peKJ = TRAIN_MASS * GRAVITY * h / 1e3;
      const keKJ = 0.5 * TRAIN_MASS * v * v / 1e3;
      const totalMechanicalKJ = peKJ + keKJ;
      const maxBarKJ = Math.max(this.initialEnergyKJ * 1.25, totalMechanicalKJ + this.thermalKJ, 350);
      return {
        heightM: h,
        speedMs: this.speedMs,
        peKJ,
        keKJ,
        thermalKJ: this.thermalKJ,
        dinoBoostKJ: this.dinoBoostKJ,
        totalMechanicalKJ,
        initialEnergyKJ: this.initialEnergyKJ,
        maxBarKJ
      };
    }
    step(dt, cb) {
      if (this.tippedOver || this.finished || this.samples.length < 2) return;
      const substeps = Math.max(1, Math.ceil(dt * 120));
      const hdt = dt / substeps;
      for (let i = 0; i < substeps; i++) {
        if (this.tippedOver || this.finished) break;
        this.substep(hdt, cb);
      }
    }
    substep(dt, cb) {
      if (this.inLiftPhase) {
        const liftSpeedMs = 15;
        this.speedMs = liftSpeedMs;
        this.s += liftSpeedMs * PX_PER_METER * dt;
        if (this.s >= this.liftEndS) {
          this.s = this.liftEndS;
          this.inLiftPhase = false;
          this.speedMs = 4.2;
          const sample2 = sampleTrackAtS(this.samples, this.s);
          const h = yToMeters(sample2.y);
          this.initialEnergyKJ = (TRAIN_MASS * GRAVITY * h + 0.5 * TRAIN_MASS * this.speedMs * this.speedMs) / 1e3;
        }
        return;
      }
      const sample = sampleTrackAtS(this.samples, this.s);
      if (sample.x >= STATION_X - 60 && !sample.isLoop && !this.rollingBack) {
        this.speedMs = Math.max(0, this.speedMs - 24 * dt);
        this.s += this.speedMs * PX_PER_METER * dt;
        if (sample.x >= STATION_X + 18 || this.speedMs <= 0.5) {
          this.finished = true;
          this.speedMs = 0;
          const { thrill, stars } = this.computeThrillScore();
          cb.onFinish(thrill, stars);
        }
        return;
      }
      if (!this.rollingBack) {
        for (const dino of this.dinos) {
          if (this.triggeredDinos.has(dino.id)) continue;
          const dinoY = GROUND_Y - 58;
          const dist = Math.hypot(sample.x - dino.x, sample.y - dinoY);
          if (dist <= dino.radius) {
            this.triggeredDinos.add(dino.id);
            const vBefore = this.speedMs;
            const vAfter = Math.max(vBefore, 0) + dino.boostSpeed;
            const addedKJ = 0.5 * TRAIN_MASS * (vAfter * vAfter - vBefore * vBefore) / 1e3;
            this.dinoBoostKJ += Math.max(0, addedKJ);
            this.speedMs = vAfter;
            this.dinoCheersCount += 1;
            cb.onDinoBoost(dino, dino.boostSpeed);
          }
        }
      }
      if (sample.isLoop && !this.rollingBack) {
        const nearTop = sample.loopPhase > Math.PI * 0.72 && sample.loopPhase < Math.PI * 1.28;
        if (nearTop) {
          const radiusM = Math.max(3.5, sample.loopRadius / PX_PER_METER);
          const minSpeedTop = Math.sqrt(GRAVITY * radiusM * 0.72);
          if (this.speedMs < minSpeedTop) {
            this.rollingBack = true;
            this.isLoopStall = true;
            this.stallReason = "Too slow at the top of the loop! Build a taller drop or smaller loop so KE = \xBDmv\xB2 keeps you on the track.";
            this.speedMs = -2.8;
            cb.onStallStart(this.stallReason, true);
            return;
          } else if (!this.loopWhooshed && sample.loopPhase >= Math.PI * 0.95) {
            this.loopWhooshed = true;
            this.loopsCleared += 1;
            cb.onLoopApex();
          }
        }
      } else {
        this.loopWhooshed = false;
      }
      const aGrav = GRAVITY * sample.dy;
      const speedSign = this.speedMs >= 0 ? 1 : -1;
      const cosSlope = Math.abs(sample.dx);
      const aFriction = -speedSign * (this.friction * GRAVITY * cosSlope + AIR_DRAG_COEFF * this.speedMs * this.speedMs);
      const oldV = this.speedMs;
      let newV = oldV + (aGrav + aFriction) * dt;
      const dsMeters = Math.abs(oldV) * dt;
      const lossKJ = TRAIN_MASS * Math.abs(aFriction) * dsMeters / 1e3;
      this.thermalKJ += lossKJ;
      if (!sample.isLoop && this.lastDy < -0.15 && sample.dy >= -0.05 && newV > 3) {
        this.hillCrestsCount += 1;
      }
      this.lastDy = sample.dy;
      if (!this.rollingBack && newV <= 0.15 && sample.dy < -0.08) {
        this.rollingBack = true;
        this.isLoopStall = false;
        this.stallReason = "Not enough Kinetic Energy to clear that hill! When PE = mgh exceeds remaining energy, the train stalls and rolls back.";
        newV = -0.6;
        cb.onStallStart(this.stallReason, false);
      }
      this.speedMs = newV;
      this.s = Math.max(this.liftEndS, Math.min(this.totalLengthS, this.s + this.speedMs * PX_PER_METER * dt));
      if (this.speedMs > this.peakSpeedMs) this.peakSpeedMs = this.speedMs;
      const curH = yToMeters(sample.y);
      if (curH > this.maxHeightM) this.maxHeightM = curH;
      if (this.rollingBack) {
        this.rollBackTimer += dt;
        if (this.rollBackTimer >= 0.85 || this.s <= this.liftEndS + 10) {
          this.tippedOver = true;
          this.speedMs = 0;
          cb.onStallTipOver(this.stallReason, this.isLoopStall);
        }
      }
    }
    computeThrillScore() {
      const speedPts = Math.round(this.peakSpeedMs * 16);
      const loopPts = this.loopsCleared * 280;
      const crestPts = this.hillCrestsCount * 95;
      const dinoPts = this.dinoCheersCount * 140;
      const thrill = speedPts + loopPts + crestPts + dinoPts;
      const target = this.level?.targetThrill ?? 500;
      let stars = 1;
      if (thrill >= target * 0.72) stars = 2;
      if (thrill >= target && (!this.level?.requireLoop || this.loopsCleared >= 1)) {
        stars = 3;
      }
      return { thrill, stars };
    }
  };

  // src/ui/HudOverlay.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var HudOverlay = class {
    scene;
    cb;
    // Root HUD layers (all scrollFactor 0)
    hudRoot;
    titleRoot;
    modalRoot;
    // Top bar elements
    topLeftPanel;
    levelNameText;
    starsText;
    scoreText;
    muteBtn;
    prevLvlBtn;
    nextLvlBtn;
    // Energy gauge panel (top-right)
    energyPanel;
    energyBg;
    peFill;
    keFill;
    thFill;
    totalFill;
    peValText;
    keValText;
    thValText;
    speedText;
    heightText;
    dinoBadgeText;
    energyBarWidth = 148;
    // Bottom build dock
    bottomDock;
    dockBg;
    designerImg;
    tipText;
    pieceButtons = /* @__PURE__ */ new Map();
    rideBtn;
    resetBtn;
    deleteNodeBtn;
    loopMinusBtn;
    loopPlusBtn;
    // Title elements
    titleBackdrop;
    titleCard;
    titlePlayBtn;
    // Modal elements (stall / victory)
    modalBackdrop;
    modalCard;
    modalCardBg;
    modalTitle;
    modalStars;
    modalBody;
    modalStats;
    modalPrimaryBtn;
    modalSecondaryBtn;
    modalIsVictory = false;
    isCompact = false;
    currentMode = "edit";
    unlockedPieces = ["hill", "dip"];
    constructor(scene, cb) {
      this.scene = scene;
      this.cb = cb;
      this.hudRoot = scene.add.container(0, 0).setDepth(500);
      this.topLeftPanel = scene.add.container(0, 0);
      this.energyPanel = scene.add.container(0, 0);
      this.bottomDock = scene.add.container(0, 0);
      this.hudRoot.add([this.topLeftPanel, this.energyPanel, this.bottomDock]);
      this.modalRoot = scene.add.container(0, 0).setDepth(650).setVisible(false);
      this.titleRoot = scene.add.container(0, 0).setDepth(700);
      this.buildTopLeftPanel();
      this.buildEnergyPanel();
      this.buildBottomDock();
      this.buildModal();
      this.buildTitleScreen();
      this.hudRoot.setScrollFactor(0, 0, true);
      this.modalRoot.setScrollFactor(0, 0, true);
      this.titleRoot.setScrollFactor(0, 0, true);
    }
    createPillButton(x, y, w, h, text, color, onClick, fontSize = 18, subText) {
      const container = this.scene.add.container(x, y);
      const bg = this.scene.add.graphics();
      const label = this.scene.add.text(0, subText ? -7 : 0, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${fontSize}px`,
        color: "#ffffff",
        stroke: "#3b1d0a",
        strokeThickness: 4
      }).setOrigin(0.5);
      let subLabel;
      if (subText) {
        subLabel = this.scene.add.text(0, 11, subText, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "11px",
          color: "#fef3c7",
          stroke: "#3b1d0a",
          strokeThickness: 2
        }).setOrigin(0.5);
        container.add([bg, label, subLabel]);
      } else {
        container.add([bg, label]);
      }
      const ref = { container, bg, label, subLabel, w, h, baseColor: color, disabled: false };
      this.drawButtonBg(ref, color, false);
      const hit = new import_phaser2.default.Geom.Rectangle(-w / 2, -h / 2, w, h);
      container.setInteractive(hit, import_phaser2.default.Geom.Rectangle.Contains);
      container.setScrollFactor(0, 0, true);
      container.on("pointerover", () => {
        if (ref.disabled) return;
        this.drawButtonBg(ref, this.lightenColor(ref.baseColor, 0.14), false);
        container.setScale(1.04);
      });
      container.on("pointerout", () => {
        this.drawButtonBg(ref, ref.disabled ? 6583435 : ref.baseColor, false);
        container.setScale(1);
      });
      container.on("pointerdown", (pointer, _lx, _ly, event) => {
        event.stopPropagation();
        if (ref.disabled) return;
        this.drawButtonBg(ref, ref.baseColor, true);
        container.setScale(0.96);
        onClick();
      });
      container.on("pointerup", () => {
        if (ref.disabled) return;
        this.drawButtonBg(ref, ref.baseColor, false);
        container.setScale(1);
      });
      return ref;
    }
    drawButtonBg(ref, color, pressed) {
      const { bg, w, h } = ref;
      bg.clear();
      const yOff = pressed ? 2 : 0;
      bg.fillStyle(3874058, 0.65);
      bg.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, 12);
      bg.fillStyle(color, 1);
      bg.fillRoundedRect(-w / 2, -h / 2 + yOff, w, h, 12);
      bg.fillStyle(16777215, 0.25);
      bg.fillRoundedRect(-w / 2 + 4, -h / 2 + 3 + yOff, w - 8, h * 0.42, 8);
      bg.lineStyle(3, 3874058, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2 + yOff, w, h, 12);
    }
    lightenColor(hex, amt) {
      const r = Math.min(255, Math.round((hex >> 16 & 255) + 255 * amt));
      const g = Math.min(255, Math.round((hex >> 8 & 255) + 255 * amt));
      const b = Math.min(255, Math.round((hex & 255) + 255 * amt));
      return r << 16 | g << 8 | b;
    }
    buildTopLeftPanel() {
      const plate = this.scene.add.graphics();
      plate.fillStyle(16776171, 0.94);
      plate.fillRoundedRect(0, 0, 316, 66, 16);
      plate.lineStyle(3, 7877903, 1);
      plate.strokeRoundedRect(0, 0, 316, 66, 16);
      this.topLeftPanel.add(plate);
      this.prevLvlBtn = this.createPillButton(26, 33, 36, 40, "\u25C0", 16096779, () => this.cb.onChangeLevel(-1), 16);
      this.nextLvlBtn = this.createPillButton(236, 33, 36, 40, "\u25B6", 16096779, () => this.cb.onChangeLevel(1), 16);
      this.muteBtn = this.createPillButton(286, 33, 42, 42, "\u{1F50A}", 165063, () => this.cb.onToggleMute(), 17);
      this.levelNameText = this.scene.add.text(131, 20, "1. Valley Warm-Up", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#9a3412"
      }).setOrigin(0.5);
      this.starsText = this.scene.add.text(84, 46, "\u2606\u2606\u2606", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#d97706",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.scoreText = this.scene.add.text(172, 46, "Best: 0", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#451a03",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.topLeftPanel.add([
        this.prevLvlBtn.container,
        this.nextLvlBtn.container,
        this.muteBtn.container,
        this.levelNameText,
        this.starsText,
        this.scoreText
      ]);
    }
    buildEnergyPanel() {
      this.energyBg = this.scene.add.graphics();
      this.energyPanel.add(this.energyBg);
      const w = 310;
      const h = 122;
      this.energyBg.fillStyle(1976635, 0.9);
      this.energyBg.fillRoundedRect(0, 0, w, h, 16);
      this.energyBg.lineStyle(3, 16498468, 1);
      this.energyBg.strokeRoundedRect(0, 0, w, h, 16);
      const header = this.scene.add.text(12, 8, "CONSERVATION OF ENERGY", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#fde68a"
      });
      this.dinoBadgeText = this.scene.add.text(w - 12, 8, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "13px",
        color: "#4ade80"
      }).setOrigin(1, 0);
      const makeRow = (y, labelStr, labelColor) => {
        const lbl = this.scene.add.text(12, y, labelStr, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: labelColor,
          fontStyle: "bold"
        });
        const track = this.scene.add.graphics();
        track.fillStyle(988970, 1);
        track.fillRoundedRect(88, y + 1, this.energyBarWidth, 13, 6);
        track.lineStyle(1.5, 4674921, 1);
        track.strokeRoundedRect(88, y + 1, this.energyBarWidth, 13, 6);
        const fill = this.scene.add.graphics();
        const val = this.scene.add.text(w - 10, y, "0 kJ", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#f8fafc",
          fontStyle: "bold"
        }).setOrigin(1, 0);
        this.energyPanel.add([lbl, track, fill, val]);
        return { fill, val };
      };
      const peRow = makeRow(30, "PE = mgh", "#38bdf8");
      this.peFill = peRow.fill;
      this.peValText = peRow.val;
      const keRow = makeRow(50, "KE = \xBDmv\xB2", "#fbbf24");
      this.keFill = keRow.fill;
      this.keValText = keRow.val;
      const thRow = makeRow(70, "Thermal", "#fb7185");
      this.thFill = thRow.fill;
      this.thValText = thRow.val;
      const totLbl = this.scene.add.text(12, 90, "Total E", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "11px",
        color: "#cbd5e1"
      });
      const totTrack = this.scene.add.graphics();
      totTrack.fillStyle(988970, 1);
      totTrack.fillRoundedRect(88, 91, this.energyBarWidth, 8, 4);
      this.totalFill = this.scene.add.graphics();
      this.speedText = this.scene.add.text(12, 104, "Speed: 0.0 m/s", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#fde047",
        fontStyle: "bold"
      });
      this.heightText = this.scene.add.text(w - 12, 104, "Height: 0.0 m", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#7dd3fc",
        fontStyle: "bold"
      }).setOrigin(1, 0);
      this.energyPanel.add([header, this.dinoBadgeText, totLbl, totTrack, this.totalFill, this.speedText, this.heightText]);
    }
    buildBottomDock() {
      this.dockBg = this.scene.add.graphics();
      this.bottomDock.add(this.dockBg);
      this.designerImg = this.scene.add.image(44, 38, "designer").setScale(0.28).setOrigin(0.5);
      this.tipText = this.scene.add.text(84, 38, "Drag handles to sculpt your coaster!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#451a03",
        wordWrap: { width: 220 }
      }).setOrigin(0, 0.5);
      this.bottomDock.add([this.designerImg, this.tipText]);
      const pieces = ["hill", "dip", "loop", "double_dip", "steep_drop"];
      for (const p of pieces) {
        const info = PIECE_LABELS[p];
        const btn = this.createPillButton(
          0,
          38,
          74,
          46,
          info.short,
          info.color,
          () => this.cb.onAddPiece(p),
          15,
          "+ Add"
        );
        this.pieceButtons.set(p, btn);
        this.bottomDock.add(btn.container);
      }
      this.deleteNodeBtn = this.createPillButton(0, 38, 46, 46, "\u2715", 14427686, () => this.cb.onDeleteSelectedNode(), 20);
      this.loopMinusBtn = this.createPillButton(0, 38, 42, 46, "R-", 8141549, () => this.cb.onAdjustLoopRadius(-12), 16);
      this.loopPlusBtn = this.createPillButton(0, 38, 42, 46, "R+", 8141549, () => this.cb.onAdjustLoopRadius(12), 16);
      this.resetBtn = this.createPillButton(0, 38, 76, 46, "RESET", 6583435, () => this.cb.onResetTrack(), 16);
      this.rideBtn = this.createPillButton(0, 38, 134, 50, "TEST RIDE \u25B6", 1483594, () => this.cb.onToggleRide(), 19);
      this.bottomDock.add([
        this.deleteNodeBtn.container,
        this.loopMinusBtn.container,
        this.loopPlusBtn.container,
        this.resetBtn.container,
        this.rideBtn.container
      ]);
    }
    buildModal() {
      this.modalBackdrop = this.scene.add.rectangle(0, 0, 1280, 720, 988970, 0.55).setOrigin(0).setScrollFactor(0).setInteractive();
      this.modalCard = this.scene.add.container(640, 340);
      this.modalCardBg = this.scene.add.graphics();
      this.modalTitle = this.scene.add.text(0, -108, "RIDE COMPLETE!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "34px",
        color: "#b45309",
        stroke: "#fffbeb",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.modalStars = this.scene.add.text(0, -64, "\u2605\u2605\u2605", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "34px",
        color: "#f59e0b",
        stroke: "#78350f",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.modalBody = this.scene.add.text(0, -8, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#451a03",
        align: "center",
        wordWrap: { width: 410 }
      }).setOrigin(0.5);
      this.modalStats = this.scene.add.text(0, 48, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#0f766e",
        align: "center",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.modalSecondaryBtn = this.createPillButton(-96, 102, 164, 48, "EDIT TRACK", 16096779, () => {
        this.hideModal();
        this.cb.onToggleRide();
      }, 18);
      this.modalPrimaryBtn = this.createPillButton(96, 102, 164, 48, "NEXT LEVEL \u25B6", 1483594, () => {
        this.hideModal();
        if (this.modalIsVictory) {
          this.cb.onNextLevel();
        } else {
          this.cb.onToggleRide();
        }
      }, 18);
      this.modalCard.add([
        this.modalCardBg,
        this.modalTitle,
        this.modalStars,
        this.modalBody,
        this.modalStats,
        this.modalSecondaryBtn.container,
        this.modalPrimaryBtn.container
      ]);
      this.modalRoot.add([this.modalBackdrop, this.modalCard]);
    }
    buildTitleScreen() {
      this.titleBackdrop = this.scene.add.rectangle(0, 0, 1280, 720, 805486, 0.34).setOrigin(0);
      this.titleCard = this.scene.add.container(640, 340);
      const cardBg = this.scene.add.graphics();
      cardBg.fillStyle(16776171, 0.95);
      cardBg.fillRoundedRect(-290, -155, 580, 310, 26);
      cardBg.lineStyle(5, 10105874, 1);
      cardBg.strokeRoundedRect(-290, -155, 580, 310, 26);
      cardBg.fillStyle(14427686, 1);
      cardBg.fillRoundedRect(-260, -172, 520, 44, 16);
      cardBg.lineStyle(4, 8138002, 1);
      cardBg.strokeRoundedRect(-260, -172, 520, 44, 16);
      const ribbonText = this.scene.add.text(0, -150, "PREHISTORIC PHYSICS PARK", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#fef08a",
        stroke: "#7c2d12",
        strokeThickness: 4
      }).setOrigin(0.5);
      const mainTitle = this.scene.add.text(46, -78, "COASTER ENERGY\nBUILDER", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "42px",
        color: "#ea580c",
        stroke: "#431407",
        strokeThickness: 7,
        align: "center",
        lineSpacing: 2
      }).setOrigin(0.5);
      const formulaBadge = this.scene.add.text(46, 8, "PE = mgh   \u21C4   KE = \xBDmv\xB2", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "21px",
        color: "#0284c7"
      }).setOrigin(0.5);
      const desc = this.scene.add.text(46, 46, "Sculpt thrilling hills & loops! Catch friendly Dino\nRoar boosts and carry riders smoothly to the station.", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#451a03",
        align: "center"
      }).setOrigin(0.5);
      const designerHero = this.scene.add.image(-198, 22, "designer").setScale(0.76).setOrigin(0.5);
      this.titlePlayBtn = this.createPillButton(46, 110, 220, 56, "START BUILDING \u25B6", 1483594, () => {
        this.cb.onStartGame();
      }, 22);
      this.titleCard.add([cardBg, ribbonText, designerHero, mainTitle, formulaBadge, desc, this.titlePlayBtn.container]);
      this.titleRoot.add([this.titleBackdrop, this.titleCard]);
    }
    showTitle(visible) {
      this.titleRoot.setVisible(visible);
      this.hudRoot.setVisible(!visible);
    }
    setMuted(muted) {
      this.muteBtn.label.setText(muted ? "\u{1F507}" : "\u{1F50A}");
    }
    updateLevelInfo(level, bestStars, bestScore, unlockedLevel) {
      this.levelNameText.setText(level.name);
      const s = "\u2605".repeat(bestStars) + "\u2606".repeat(Math.max(0, 3 - bestStars));
      this.starsText.setText(s);
      this.scoreText.setText(`Best: ${bestScore}`);
      this.prevLvlBtn.disabled = level.id <= 1;
      this.nextLvlBtn.disabled = level.id >= Math.min(LEVELS.length, unlockedLevel);
      this.drawButtonBg(this.prevLvlBtn, this.prevLvlBtn.disabled ? 9741240 : this.prevLvlBtn.baseColor, false);
      this.drawButtonBg(this.nextLvlBtn, this.nextLvlBtn.disabled ? 9741240 : this.nextLvlBtn.baseColor, false);
    }
    setUnlockedPieces(pieces) {
      this.unlockedPieces = pieces;
      for (const [piece, btn] of this.pieceButtons.entries()) {
        const unlocked = pieces.includes(piece);
        btn.disabled = !unlocked || this.currentMode !== "edit";
        if (btn.subLabel) {
          btn.subLabel.setText(unlocked ? "+ Add" : "\u{1F512} Lock");
        }
        this.drawButtonBg(btn, unlocked ? btn.baseColor : 6583435, false);
      }
    }
    setMode(mode, tipOverride) {
      this.currentMode = mode;
      if (mode === "edit") {
        this.rideBtn.label.setText("TEST RIDE \u25B6");
        this.rideBtn.baseColor = 1483594;
      } else {
        this.rideBtn.label.setText("EDIT TRACK \u270E");
        this.rideBtn.baseColor = 15357964;
      }
      this.drawButtonBg(this.rideBtn, this.rideBtn.baseColor, false);
      this.setUnlockedPieces(this.unlockedPieces);
      if (tipOverride) {
        this.tipText.setText(tipOverride);
      }
    }
    setTip(text) {
      this.tipText.setText(text);
    }
    setSelectedNodeControls(canDelete, isLoop) {
      const showEdit = this.currentMode === "edit";
      this.deleteNodeBtn.container.setVisible(showEdit && canDelete);
      this.loopMinusBtn.container.setVisible(showEdit && isLoop);
      this.loopPlusBtn.container.setVisible(showEdit && isLoop);
    }
    updateEnergy(snap, dinoFlashAlpha = 0) {
      const maxE = Math.max(1, snap.maxBarKJ);
      const w = this.energyBarWidth;
      const peW = Math.min(w, snap.peKJ / maxE * w);
      const keW = Math.min(w, snap.keKJ / maxE * w);
      const thW = Math.min(w, snap.thermalKJ / maxE * w);
      this.peFill.clear();
      this.peFill.fillStyle(3718648, 1);
      if (peW > 1) this.peFill.fillRoundedRect(88, 31, peW, 13, 5);
      this.keFill.clear();
      this.keFill.fillStyle(16498468, 1);
      if (keW > 1) this.keFill.fillRoundedRect(88, 51, keW, 13, 5);
      this.thFill.clear();
      this.thFill.fillStyle(16478597, 1);
      if (thW > 1) this.thFill.fillRoundedRect(88, 71, thW, 13, 5);
      this.totalFill.clear();
      let curX = 88;
      const totScale = Math.min(1, w / Math.max(1, peW + keW + thW));
      const sPe = peW * totScale;
      const sKe = keW * totScale;
      const sTh = thW * totScale;
      if (sPe > 0.5) {
        this.totalFill.fillStyle(3718648, 1);
        this.totalFill.fillRect(curX, 91, sPe, 8);
        curX += sPe;
      }
      if (sKe > 0.5) {
        this.totalFill.fillStyle(16498468, 1);
        this.totalFill.fillRect(curX, 91, sKe, 8);
        curX += sKe;
      }
      if (sTh > 0.5) {
        this.totalFill.fillStyle(16478597, 1);
        this.totalFill.fillRect(curX, 91, sTh, 8);
      }
      this.peValText.setText(`${Math.round(snap.peKJ)} kJ`);
      this.keValText.setText(`${Math.round(snap.keKJ)} kJ`);
      this.thValText.setText(`${Math.round(snap.thermalKJ)} kJ`);
      this.speedText.setText(`Speed: ${Math.abs(snap.speedMs).toFixed(1)} m/s`);
      this.heightText.setText(`Height: ${snap.heightM.toFixed(1)} m`);
      if (dinoFlashAlpha > 0.05) {
        this.dinoBadgeText.setText("\u{1F995} +DINO BOOST!");
        this.dinoBadgeText.setAlpha(Math.min(1, dinoFlashAlpha));
      } else {
        this.dinoBadgeText.setText("");
      }
    }
    showStallModal(reason, snap) {
      this.modalIsVictory = false;
      this.drawModalBg(16773618, 14753096);
      this.modalTitle.setText("WHOA! TRAIN STALLED!");
      this.modalTitle.setColor("#be123c");
      this.modalStars.setText("\u{1F4A8} \u{1F4AB} \u{1F4A8}");
      this.modalBody.setText(reason);
      this.modalStats.setText(
        `Thermal Friction Loss: ${Math.round(snap.thermalKJ)} kJ   \u2022   Peak Height: ${snap.heightM.toFixed(1)} m`
      );
      this.modalSecondaryBtn.label.setText("EDIT TRACK");
      this.modalPrimaryBtn.label.setText("FIX & RETRY");
      this.modalPrimaryBtn.baseColor = 15357964;
      this.drawButtonBg(this.modalPrimaryBtn, 15357964, false);
      this.modalRoot.setVisible(true);
    }
    showVictoryModal(thrill, stars, peakSpeed, thermalKJ, unlockedPiece, hasNextLevel = true) {
      this.modalIsVictory = true;
      this.drawModalBg(16776171, 14251782);
      this.modalTitle.setText("RIDE COMPLETE!");
      this.modalTitle.setColor("#b45309");
      this.modalStars.setText("\u2605".repeat(stars) + "\u2606".repeat(Math.max(0, 3 - stars)));
      const unlockLine = unlockedPiece ? `
\u{1F389} UNLOCKED NEW PIECE: ${PIECE_LABELS[unlockedPiece].label.toUpperCase()}!` : "\nSmooth Conservation of Energy all the way to the station!";
      this.modalBody.setText(`Thrill Score: ${thrill}${unlockLine}`);
      this.modalStats.setText(`Peak Speed: ${peakSpeed.toFixed(1)} m/s   \u2022   Friction Loss: ${Math.round(thermalKJ)} kJ`);
      this.modalSecondaryBtn.label.setText("EDIT TRACK");
      this.modalPrimaryBtn.label.setText(hasNextLevel ? "NEXT LEVEL \u25B6" : "PLAY AGAIN \u25B6");
      this.modalPrimaryBtn.baseColor = 1483594;
      this.drawButtonBg(this.modalPrimaryBtn, 1483594, false);
      this.modalRoot.setVisible(true);
    }
    drawModalBg(fill, stroke) {
      this.modalCardBg.clear();
      this.modalCardBg.fillStyle(fill, 0.97);
      this.modalCardBg.fillRoundedRect(-245, -142, 490, 286, 22);
      this.modalCardBg.lineStyle(5, stroke, 1);
      this.modalCardBg.strokeRoundedRect(-245, -142, 490, 286, 22);
    }
    hideModal() {
      this.modalRoot.setVisible(false);
    }
    /**
     * Reflows all HUD elements cleanly across desktop (1280x720), editor pane (~820px),
     * and mobile landscape (844x390) without clipping or overlapping.
     */
    layout(width, height) {
      this.isCompact = width < 920 || height < 480;
      const padX = this.isCompact ? 12 : 16;
      const padTop = this.isCompact ? 10 : 14;
      const topLeftSafeX = this.isCompact ? 56 : 16;
      const topScale = this.isCompact ? Math.min(0.84, (width - 80) / 680) : 1;
      this.topLeftPanel.setPosition(topLeftSafeX, padTop).setScale(topScale);
      const energyScale = this.isCompact ? Math.min(0.82, (width - 80) / 680) : 1;
      this.energyPanel.setPosition(width - padX - 310 * energyScale, padTop).setScale(energyScale);
      const dockH = this.isCompact ? 64 : 76;
      const dockY = height - dockH - (this.isCompact ? 8 : 12);
      const dockW = Math.min(width - padX * 2, 1180);
      const dockX = (width - dockW) / 2;
      this.bottomDock.setPosition(dockX, dockY);
      this.dockBg.clear();
      this.dockBg.fillStyle(16776171, 0.94);
      this.dockBg.fillRoundedRect(0, 0, dockW, dockH, 18);
      this.dockBg.lineStyle(3, 7877903, 1);
      this.dockBg.strokeRoundedRect(0, 0, dockW, dockH, 18);
      const cy = dockH / 2;
      const showTip = dockW >= 880;
      this.designerImg.setVisible(dockW >= 720).setPosition(38, cy).setScale(this.isCompact ? 0.22 : 0.27);
      const btnScale = this.isCompact ? 0.84 : 1;
      const rideX = dockW - 76 * btnScale;
      const resetX = rideX - 114 * btnScale;
      this.rideBtn.container.setPosition(rideX, cy).setScale(btnScale);
      this.resetBtn.container.setPosition(resetX, cy).setScale(btnScale);
      const pieces = ["hill", "dip", "loop", "double_dip", "steep_drop"];
      const pieceStartX = showTip ? 332 : dockW >= 720 ? 105 : 46;
      this.tipText.setVisible(showTip).setPosition(74, cy).setWordWrapWidth(Math.max(120, pieceStartX - 116));
      const availW = resetX - 54 * btnScale - pieceStartX;
      const pieceGap = Math.min(82 * btnScale, Math.max(54 * btnScale, availW / (pieces.length + 1.4)));
      const pScale = Math.min(btnScale, pieceGap / 78);
      pieces.forEach((p, idx) => {
        const btn = this.pieceButtons.get(p);
        if (btn) {
          btn.container.setPosition(pieceStartX + idx * pieceGap, cy).setScale(pScale);
        }
      });
      const editToolsX = pieceStartX + pieces.length * pieceGap + 12 * pScale;
      this.deleteNodeBtn.container.setPosition(editToolsX, cy).setScale(pScale);
      this.loopMinusBtn.container.setPosition(editToolsX + 46 * pScale, cy).setScale(pScale);
      this.loopPlusBtn.container.setPosition(editToolsX + 92 * pScale, cy).setScale(pScale);
      this.titleBackdrop.setSize(width, height);
      const titleScale = Math.min(1, (width - 32) / 620, (height - 28) / 360);
      this.titleCard.setPosition(width / 2, height / 2).setScale(titleScale);
      this.modalBackdrop.setSize(width, height);
      const modalScale = Math.min(1, (width - 32) / 530, (height - 28) / 320);
      this.modalCard.setPosition(width / 2, height / 2).setScale(modalScale);
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser3.default.Scene {
    saveData = structuredClone(DEFAULT_SAVE);
    screenState = "title";
    mode = "edit";
    levelIndex = 0;
    userNodes = [];
    selectedNodeId = null;
    draggingNodeId = null;
    trackSamples = [];
    coasterPhysics = new CoasterPhysics();
    // World layers
    worldLayer;
    uiCamera;
    bgSky;
    bgFerns;
    groundTile;
    guideGraphics;
    trackGraphics;
    handleLayer;
    handleVisuals = [];
    stationSprite;
    dinoActors = [];
    // Coaster train (2 coupled cars)
    trainLead;
    trainTail;
    stallStars = [];
    // Particles & dynamic VFX
    volcanoTimer = 0;
    fireworkTimer = 0;
    fireworksActive = false;
    dinoFlashAlpha = 0;
    chainPhase = 0;
    // HUD & lifecycle
    hud;
    unsubscribeAutoSave = null;
    onResizeBound = null;
    isPaused = false;
    constructor() {
      super("GameScene");
    }
    init(data) {
      this.saveData = data?.saveData ? structuredClone(data.saveData) : structuredClone(DEFAULT_SAVE);
      this.screenState = data?.showTitle === false ? "playing" : "title";
      this.mode = "edit";
      this.selectedNodeId = null;
      this.draggingNodeId = null;
      this.fireworksActive = false;
      this.dinoFlashAlpha = 0;
      this.isPaused = false;
    }
    create() {
      this.cameras.main.setBackgroundColor("#2ea3f2");
      this.cameras.main.setBounds(0, -180, WORLD_WIDTH, GROUND_Y + 480);
      this.worldLayer = this.add.layer();
      this.bgSky = this.add.tileSprite(WORLD_WIDTH / 2, GROUND_Y - 140, WORLD_WIDTH + 1600, 1024, "valley_bg").setTileScale(0.75, 0.75).setScrollFactor(0.35, 0.2).setDepth(0);
      this.bgFerns = this.add.tileSprite(WORLD_WIDTH / 2, GROUND_Y - 72, WORLD_WIDTH + 1600, 220, "ferns_mid").setTileScale(0.32, 0.32).setAlpha(0.78).setScrollFactor(0.7, 0.85).setDepth(5);
      const deepSoil = this.add.rectangle(WORLD_WIDTH / 2, GROUND_Y + 340, WORLD_WIDTH + 1600, 500, 10173977).setDepth(14);
      this.groundTile = this.add.tileSprite(WORLD_WIDTH / 2, GROUND_Y + 122, WORLD_WIDTH + 1600, 252, "ground_tile").setTileScale(0.5, 0.5).setDepth(15);
      this.guideGraphics = this.add.graphics().setDepth(20);
      this.trackGraphics = this.add.graphics().setDepth(30);
      this.stationSprite = this.add.image(STATION_X, GROUND_Y + 8, "station_finish").setOrigin(0.5, 1).setScale(0.46).setDepth(25);
      this.trainTail = this.add.image(LIFT_START_X, GROUND_Y - 60, "coaster_tail").setScale(0.24).setOrigin(0.5, 0.84).setDepth(42);
      this.trainLead = this.add.image(LIFT_START_X + 46, GROUND_Y - 60, "coaster_car").setScale(0.24).setOrigin(0.5, 0.84).setDepth(43);
      this.handleLayer = this.add.container(0, 0).setDepth(60);
      const staticWorld = [
        this.bgSky,
        this.bgFerns,
        deepSoil,
        this.groundTile,
        this.guideGraphics,
        this.trackGraphics,
        this.stationSprite,
        this.trainTail,
        this.trainLead,
        this.handleLayer
      ];
      this.worldLayer.add(staticWorld);
      this.hud = new HudOverlay(this, {
        onStartGame: () => this.startFromTitle(),
        onToggleRide: () => this.toggleRideMode(),
        onResetTrack: () => this.resetCurrentLevelTrack(),
        onAddPiece: (piece) => this.insertTrackPiece(piece),
        onDeleteSelectedNode: () => this.deleteSelectedNode(),
        onAdjustLoopRadius: (delta) => this.adjustSelectedLoopRadius(delta),
        onChangeLevel: (delta) => this.changeLevel(delta),
        onNextLevel: () => this.advanceToNextLevel(),
        onToggleMute: () => this.toggleMute()
      });
      this.hud.setMuted(this.saveData.muted);
      this.hud.showTitle(this.screenState === "title");
      this.uiCamera = this.cameras.add(0, 0, this.scale.width, this.scale.height, false, "uiCamera");
      this.cameras.main.ignore([this.hud.hudRoot, this.hud.titleRoot, this.hud.modalRoot]);
      this.uiCamera.ignore(staticWorld);
      this.uiCamera.ignore(this.worldLayer);
      this.setupInputs();
      this.loadLevel(Math.min(this.levelIndex, LEVELS.length - 1));
      this.layoutViewport(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        if (!this.sys.isActive()) return;
        this.layoutViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.unsubscribeAutoSave = registerAutoSave(() => this.saveData);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
          this.onResizeBound = null;
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      this.registerWindowGameHandle();
    }
    setupInputs() {
      this.input.on("pointerdown", (pointer) => {
        audioManager.unlockAndStartBgm();
        if (this.screenState === "title") {
          this.startFromTitle();
          return;
        }
        if (this.mode !== "edit") return;
        if (pointer.y < 110 || pointer.y > this.scale.height - 92) return;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        if (wp.x > LIFT_TOP_X + 45 && wp.x < STATION_X - 135 && wp.y > 70 && wp.y < GROUND_Y - 25) {
          const nearHandle = this.userNodes.some((n) => Math.hypot(n.x - wp.x, n.y - wp.y) < 34);
          if (!nearHandle && this.userNodes.length < 10) {
            const nearTrack = this.trackSamples.some((s) => Math.hypot(s.x - wp.x, s.y - wp.y) < 42);
            if (nearTrack) {
              const newNode = {
                id: `n_${Date.now()}_${Math.floor(Math.random() * 999)}`,
                x: Math.round(wp.x),
                y: Math.round(wp.y)
              };
              this.userNodes.push(newNode);
              this.userNodes.sort((a, b) => a.x - b.x);
              this.selectedNodeId = newNode.id;
              this.draggingNodeId = newNode.id;
              audioManager.play("click");
              this.rebuildTrackAndHandles();
            }
          }
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.mode !== "edit" || !this.draggingNodeId || !pointer.isDown) return;
        const node = this.userNodes.find((n) => n.id === this.draggingNodeId);
        if (!node) return;
        const wp = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
        node.x = import_phaser3.default.Math.Clamp(wp.x, LIFT_TOP_X + 55, STATION_X - 140);
        const minY = node.loopRadius ? 65 + node.loopRadius * 2 : 70;
        node.y = import_phaser3.default.Math.Clamp(wp.y, minY, GROUND_Y - 30);
        this.userNodes.sort((a, b) => a.x - b.x);
        this.rebuildTrackAndHandles();
      });
      this.input.on("pointerup", () => {
        this.draggingNodeId = null;
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        audioManager.unlockAndStartBgm();
        if (this.screenState === "title") {
          this.startFromTitle();
        } else {
          this.toggleRideMode();
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        audioManager.unlockAndStartBgm();
        if (this.screenState === "title") {
          this.startFromTitle();
        }
      });
      this.input.keyboard?.on("keydown-R", () => {
        if (this.screenState === "playing") {
          this.resetCurrentLevelTrack();
        }
      });
      this.input.keyboard?.on("keydown-DELETE", () => {
        if (this.screenState === "playing" && this.mode === "edit") {
          this.deleteSelectedNode();
        }
      });
    }
    getCurrentLevel() {
      return LEVELS[this.levelIndex] ?? LEVELS[0];
    }
    startFromTitle() {
      if (this.screenState !== "title") return;
      audioManager.unlockAndStartBgm();
      audioManager.play("click");
      this.screenState = "playing";
      this.hud.showTitle(false);
      this.layoutViewport(this.scale.width, this.scale.height);
      this.syncWindowState();
    }
    loadLevel(index) {
      this.levelIndex = import_phaser3.default.Math.Clamp(index, 0, LEVELS.length - 1);
      const level = this.getCurrentLevel();
      this.mode = "edit";
      this.fireworksActive = false;
      this.hud.hideModal();
      if (level.requireLoop && !this.saveData.unlockedPieces.includes("loop")) {
        this.saveData.unlockedPieces.push("loop");
      }
      this.userNodes = level.initialNodes.map((n, i) => ({
        id: `init_${i}`,
        x: n.x,
        y: metersToY(n.yOffsetM),
        loopRadius: n.loopRadius
      }));
      this.selectedNodeId = this.userNodes[0]?.id ?? null;
      this.spawnDinosaurs(level);
      this.rebuildTrackAndHandles();
      this.resetTrainToStart();
      this.hud.updateLevelInfo(
        level,
        this.saveData.bestStars[level.id] ?? 0,
        this.saveData.bestScores[level.id] ?? 0,
        this.saveData.unlockedLevel
      );
      this.hud.setUnlockedPieces(this.saveData.unlockedPieces);
      this.hud.setMode("edit", level.tip);
      this.updateSelectionHud();
      this.layoutViewport(this.scale.width, this.scale.height);
      this.syncWindowState();
    }
    spawnDinosaurs(level) {
      for (const d of this.dinoActors) {
        d.sprite.destroy();
        d.zoneRing.destroy();
      }
      this.dinoActors = [];
      for (const cfg of level.dinos) {
        const key = cfg.kind === "bronto" ? "dino_bronto" : "dino_trike";
        const baseScale = cfg.kind === "bronto" ? 0.36 : 0.34;
        const sprite = this.add.sprite(cfg.x, GROUND_Y + 8, key).setOrigin(0.5, 1).setScale(baseScale).setDepth(24);
        const zoneRing = this.add.graphics().setDepth(18);
        zoneRing.lineStyle(3, 4906624, 0.55);
        zoneRing.strokeCircle(cfg.x, GROUND_Y - 58, cfg.radius);
        zoneRing.fillStyle(4906624, 0.08);
        zoneRing.fillCircle(cfg.x, GROUND_Y - 58, cfg.radius);
        this.worldLayer.add([zoneRing, sprite]);
        this.uiCamera?.ignore([zoneRing, sprite]);
        this.dinoActors.push({ config: cfg, sprite, zoneRing, baseScale, cheering: false });
      }
    }
    rebuildTrackAndHandles() {
      const level = this.getCurrentLevel();
      this.trackSamples = buildTrackSamples(level.liftHeightM, this.userNodes);
      this.drawEnergyGuide(level);
      this.drawCoasterTrack();
      this.rebuildHandleVisuals();
      if (this.mode === "edit") {
        this.resetTrainToStart();
      }
    }
    drawEnergyGuide(level) {
      this.guideGraphics.clear();
      if (this.mode !== "edit") return;
      const startY = metersToY(level.liftHeightM);
      this.guideGraphics.lineStyle(2.5, 16707722, 0.85);
      const dashLen = 14;
      const gapLen = 10;
      for (let x = LIFT_TOP_X; x < STATION_X - 40; x += dashLen + gapLen) {
        const progress = (x - LIFT_TOP_X) / (STATION_X - LIFT_TOP_X);
        const y1 = startY + progress * 34;
        const y2 = startY + Math.min(1, progress + dashLen / (STATION_X - LIFT_TOP_X)) * 34;
        this.guideGraphics.beginPath();
        this.guideGraphics.moveTo(x, y1);
        this.guideGraphics.lineTo(Math.min(STATION_X - 40, x + dashLen), y2);
        this.guideGraphics.strokePath();
      }
    }
    drawCoasterTrack() {
      const g = this.trackGraphics;
      g.clear();
      const samples = this.trackSamples;
      if (samples.length < 2) return;
      let lastPillarX = -999;
      for (let i = 0; i < samples.length; i += 6) {
        const pt = samples[i];
        if (pt.isLoop) continue;
        if (pt.x - lastPillarX < 108) continue;
        if (pt.y > GROUND_Y - 30) continue;
        lastPillarX = pt.x;
        g.lineStyle(7, 1013358, 0.92);
        g.beginPath();
        g.moveTo(pt.x, pt.y + 8);
        g.lineTo(pt.x, GROUND_Y + 6);
        g.strokePath();
        g.lineStyle(3, 6220500, 0.65);
        g.beginPath();
        g.moveTo(pt.x - 2, pt.y + 8);
        g.lineTo(pt.x - 2, GROUND_Y + 4);
        g.strokePath();
        g.fillStyle(6583435, 1);
        g.fillRoundedRect(pt.x - 10, GROUND_Y - 4, 20, 12, 3);
      }
      g.lineStyle(9, 8138002, 1);
      g.beginPath();
      g.moveTo(samples[0].x, samples[0].y + 8);
      for (let i = 1; i < samples.length; i++) {
        g.lineTo(samples[i].x, samples[i].y + 8);
      }
      g.strokePath();
      g.lineStyle(5, 16436245, 1);
      g.beginPath();
      g.moveTo(samples[0].x, samples[0].y + 8);
      for (let i = 1; i < samples.length; i++) {
        g.lineTo(samples[i].x, samples[i].y + 8);
      }
      g.strokePath();
      g.lineStyle(2.5, 4528643, 0.9);
      let lastTieS = -100;
      for (const pt of samples) {
        if (pt.s - lastTieS >= 18) {
          lastTieS = pt.s;
          const nx = -pt.dy;
          const ny = pt.dx;
          g.beginPath();
          g.moveTo(pt.x, pt.y);
          g.lineTo(pt.x + nx * 9, pt.y + ny * 9);
          g.strokePath();
        }
      }
      g.lineStyle(9, 4524554, 1);
      g.beginPath();
      g.moveTo(samples[0].x, samples[0].y);
      for (let i = 1; i < samples.length; i++) {
        g.lineTo(samples[i].x, samples[i].y);
      }
      g.strokePath();
      g.lineStyle(5, 15680580, 1);
      g.beginPath();
      g.moveTo(samples[0].x, samples[0].y);
      for (let i = 1; i < samples.length; i++) {
        g.lineTo(samples[i].x, samples[i].y);
      }
      g.strokePath();
      g.lineStyle(2, 16557477, 0.8);
      g.beginPath();
      g.moveTo(samples[0].x, samples[0].y - 1.5);
      for (let i = 1; i < samples.length; i++) {
        g.lineTo(samples[i].x, samples[i].y - 1.5);
      }
      g.strokePath();
      g.lineStyle(3, 16707722, 0.95);
      const liftLen = Math.hypot(LIFT_TOP_X - LIFT_START_X, metersToY(this.getCurrentLevel().liftHeightM) - metersToY(4.5));
      const liftStartY = metersToY(4.5);
      const liftTopY = metersToY(this.getCurrentLevel().liftHeightM);
      const steps = Math.floor(liftLen / 28);
      for (let k = 0; k < steps; k++) {
        const t = (k + this.chainPhase) % steps / steps;
        const cx = LIFT_START_X + (LIFT_TOP_X - LIFT_START_X) * t;
        const cy = liftStartY + (liftTopY - liftStartY) * t;
        g.fillStyle(16707722, 1);
        g.fillCircle(cx, cy + 4, 3);
      }
    }
    rebuildHandleVisuals() {
      for (const hv of this.handleVisuals) {
        hv.container.destroy();
      }
      this.handleVisuals = [];
      if (this.mode !== "edit") return;
      for (const node of this.userNodes) {
        const isSelected = node.id === this.selectedNodeId;
        const isLoop = Boolean(node.loopRadius && node.loopRadius >= 40);
        const container = this.add.container(node.x, node.y);
        const circle = this.add.graphics();
        const radius = isSelected ? 19 : 16;
        circle.fillStyle(isLoop ? 15680580 : 16436245, 1);
        circle.fillCircle(0, 0, radius);
        circle.lineStyle(4, isSelected ? 16777215 : 4528643, 1);
        circle.strokeCircle(0, 0, radius);
        circle.fillStyle(16777215, 0.45);
        circle.fillCircle(-4, -5, 5);
        const hM = Math.round(yToMeters(node.y));
        const tag = isLoop ? `LOOP
${Math.round((node.loopRadius ?? 80) / PX_PER_METER)}m` : `${hM}m`;
        const label = this.add.text(0, -28, tag, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "14px",
          color: "#ffffff",
          stroke: "#451a03",
          strokeThickness: 4,
          align: "center"
        }).setOrigin(0.5, 1);
        container.add([circle, label]);
        const hitCircle = new import_phaser3.default.Geom.Circle(0, 0, 28);
        container.setInteractive(hitCircle, import_phaser3.default.Geom.Circle.Contains);
        container.on("pointerdown", (_p, _lx, _ly, event) => {
          event.stopPropagation();
          audioManager.unlockAndStartBgm();
          audioManager.play("click");
          this.selectedNodeId = node.id;
          this.draggingNodeId = node.id;
          this.updateSelectionHud();
          this.rebuildHandleVisuals();
        });
        this.handleLayer.add(container);
        this.handleVisuals.push({ nodeId: node.id, container, circle, label });
      }
    }
    updateSelectionHud() {
      const sel = this.userNodes.find((n) => n.id === this.selectedNodeId);
      const canDelete = Boolean(sel && this.userNodes.length > 2);
      const isLoop = Boolean(sel?.loopRadius && sel.loopRadius >= 40);
      this.hud.setSelectedNodeControls(canDelete, isLoop);
    }
    insertTrackPiece(piece) {
      if (this.mode !== "edit") return;
      if (!this.saveData.unlockedPieces.includes(piece)) return;
      audioManager.play("click");
      const anchorsX = [LIFT_TOP_X, ...this.userNodes.map((n) => n.x), STATION_X - 110];
      let bestGap = 0;
      let midX = 900;
      for (let i = 0; i < anchorsX.length - 1; i++) {
        const gap = anchorsX[i + 1] - anchorsX[i];
        if (gap > bestGap) {
          bestGap = gap;
          midX = (anchorsX[i] + anchorsX[i + 1]) / 2;
        }
      }
      const liftM = this.getCurrentLevel().liftHeightM;
      const mkId = () => `p_${Date.now()}_${Math.floor(Math.random() * 9999)}`;
      if (piece === "hill") {
        const n = { id: mkId(), x: midX, y: metersToY(Math.max(12, liftM * 0.65)) };
        this.userNodes.push(n);
        this.selectedNodeId = n.id;
      } else if (piece === "dip") {
        const n = { id: mkId(), x: midX, y: metersToY(5.5) };
        this.userNodes.push(n);
        this.selectedNodeId = n.id;
      } else if (piece === "loop") {
        const n = { id: mkId(), x: midX, y: metersToY(6.5), loopRadius: 84 };
        this.userNodes.push(n);
        this.selectedNodeId = n.id;
      } else if (piece === "double_dip") {
        const n1 = { id: mkId(), x: Math.max(LIFT_TOP_X + 70, midX - 65), y: metersToY(6) };
        const n2 = { id: mkId(), x: midX, y: metersToY(Math.max(14, liftM * 0.55)) };
        const n3 = { id: mkId(), x: Math.min(STATION_X - 150, midX + 65), y: metersToY(6) };
        this.userNodes.push(n1, n2, n3);
        this.selectedNodeId = n2.id;
      } else if (piece === "steep_drop") {
        const n1 = { id: mkId(), x: Math.max(LIFT_TOP_X + 70, midX - 55), y: metersToY(Math.max(18, liftM * 0.72)) };
        const n2 = { id: mkId(), x: Math.min(STATION_X - 150, midX + 45), y: metersToY(4.5) };
        this.userNodes.push(n1, n2);
        this.selectedNodeId = n2.id;
      }
      while (this.userNodes.length > 10) {
        this.userNodes.shift();
      }
      this.userNodes.sort((a, b) => a.x - b.x);
      this.hud.setTip(`Added ${PIECE_LABELS[piece].label}! ${PIECE_LABELS[piece].desc}`);
      this.updateSelectionHud();
      this.rebuildTrackAndHandles();
    }
    deleteSelectedNode() {
      if (this.mode !== "edit" || !this.selectedNodeId || this.userNodes.length <= 2) return;
      audioManager.play("click");
      this.userNodes = this.userNodes.filter((n) => n.id !== this.selectedNodeId);
      this.selectedNodeId = this.userNodes[0]?.id ?? null;
      this.updateSelectionHud();
      this.rebuildTrackAndHandles();
    }
    adjustSelectedLoopRadius(delta) {
      if (this.mode !== "edit" || !this.selectedNodeId) return;
      const node = this.userNodes.find((n) => n.id === this.selectedNodeId);
      if (!node || !node.loopRadius) return;
      audioManager.play("click");
      node.loopRadius = import_phaser3.default.Math.Clamp(node.loopRadius + delta, 56, 128);
      node.y = Math.max(65 + node.loopRadius * 2, node.y);
      this.rebuildTrackAndHandles();
    }
    resetCurrentLevelTrack() {
      audioManager.play("click");
      this.loadLevel(this.levelIndex);
    }
    changeLevel(delta) {
      const next = import_phaser3.default.Math.Clamp(this.levelIndex + delta, 0, Math.min(LEVELS.length - 1, this.saveData.unlockedLevel - 1));
      if (next !== this.levelIndex) {
        audioManager.play("click");
        this.loadLevel(next);
      }
    }
    advanceToNextLevel() {
      audioManager.play("click");
      if (this.levelIndex + 1 < LEVELS.length) {
        this.loadLevel(this.levelIndex + 1);
      } else {
        this.loadLevel(0);
      }
    }
    toggleMute() {
      const muted = audioManager.toggleMute();
      this.saveData.muted = muted;
      this.hud.setMuted(muted);
      saveGameData(this.saveData);
    }
    toggleRideMode() {
      audioManager.unlockAndStartBgm();
      if (this.mode === "edit") {
        this.startTestRide();
      } else {
        this.returnToEditMode();
      }
    }
    startTestRide() {
      const level = this.getCurrentLevel();
      this.mode = "riding";
      this.fireworksActive = false;
      this.dinoFlashAlpha = 0;
      this.hud.hideModal();
      this.clearStallStars();
      this.trackSamples = buildTrackSamples(level.liftHeightM, this.userNodes);
      this.coasterPhysics.reset(this.trackSamples, level);
      this.drawEnergyGuide(level);
      this.rebuildHandleVisuals();
      for (const d of this.dinoActors) {
        d.zoneRing.setVisible(false);
        d.cheering = false;
        d.sprite.stop();
        d.sprite.setTexture(d.config.kind === "bronto" ? "dino_bronto" : "dino_trike");
      }
      this.hud.setMode("riding", "Watch PE = mgh and KE = \xBDmv\xB2 trade energy in real time!");
      this.updateSelectionHud();
      audioManager.play("launch");
      const rideZoom = Math.max(0.75, Math.min(1.08, this.scale.width / 1180));
      this.cameras.main.zoomTo(rideZoom, 420, "Sine.easeOut");
      this.cameras.main.startFollow(this.trainLead, true, 0.12, 0.1, -60, 20);
      this.syncWindowState();
    }
    returnToEditMode() {
      const level = this.getCurrentLevel();
      this.mode = "edit";
      this.fireworksActive = false;
      this.hud.hideModal();
      this.clearStallStars();
      for (const d of this.dinoActors) {
        d.zoneRing.setVisible(true);
        d.cheering = false;
        d.sprite.stop();
        d.sprite.setTexture(d.config.kind === "bronto" ? "dino_bronto" : "dino_trike");
      }
      this.resetTrainToStart();
      this.drawEnergyGuide(level);
      this.rebuildHandleVisuals();
      this.hud.setMode("edit", level.tip);
      this.updateSelectionHud();
      this.cameras.main.stopFollow();
      this.layoutViewport(this.scale.width, this.scale.height);
      this.syncWindowState();
    }
    resetTrainToStart() {
      const level = this.getCurrentLevel();
      this.coasterPhysics.reset(this.trackSamples, level);
      this.updateTrainVisuals(false);
      if (this.mode === "edit") {
        const crestPE = 1e3 * 9.81 * level.liftHeightM / 1e3;
        this.hud.updateEnergy(
          {
            heightM: level.liftHeightM,
            speedMs: 0,
            peKJ: crestPE,
            keKJ: 0,
            thermalKJ: 0,
            dinoBoostKJ: 0,
            totalMechanicalKJ: crestPE,
            initialEnergyKJ: crestPE,
            maxBarKJ: Math.max(crestPE * 1.25, 350)
          },
          0
        );
      } else {
        this.hud.updateEnergy(this.coasterPhysics.getEnergySnapshot(), 0);
      }
    }
    updateTrainVisuals(tipped) {
      const leadS = this.coasterPhysics.s;
      const tailS = Math.max(0, leadS - 54);
      const pLead = sampleTrackAtS(this.trackSamples, leadS);
      const pTail = sampleTrackAtS(this.trackSamples, tailS);
      this.trainLead.setPosition(pLead.x, pLead.y - 4);
      this.trainTail.setPosition(pTail.x, pTail.y - 4);
      if (tipped) {
        this.trainLead.setRotation(pLead.angle + 0.65);
        this.trainTail.setRotation(pTail.angle - 0.52);
      } else {
        this.trainLead.setRotation(pLead.angle);
        this.trainTail.setRotation(pTail.angle);
      }
    }
    triggerDinoCheer(dino) {
      audioManager.play("dino_cheer");
      this.dinoFlashAlpha = 1.6;
      this.cameras.main.shake(180, 4e-3);
      this.hud.setTip("ROAR! Friendly Dino Cheer boosted your Kinetic Energy (KE = \xBDmv\xB2)!");
      const actor = this.dinoActors.find((a) => a.config.id === dino.id);
      if (actor) {
        actor.cheering = true;
        const animKey = dino.kind === "bronto" ? "bronto_cheer" : "trike_cheer";
        if (this.anims.exists(animKey)) {
          actor.sprite.play(animKey);
        }
        const bubble = this.add.text(dino.x, GROUND_Y - 145, "ROAR!\n+SPEED!", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "26px",
          color: "#fef08a",
          stroke: "#14532d",
          strokeThickness: 6,
          align: "center"
        }).setOrigin(0.5).setDepth(80);
        this.worldLayer.add(bubble);
        this.uiCamera?.ignore(bubble);
        this.tweens.add({
          targets: bubble,
          y: bubble.y - 55,
          alpha: 0,
          duration: 1350,
          ease: "Cubic.easeOut",
          onComplete: () => bubble.destroy()
        });
        this.spawnBurst(this.trainLead.x, this.trainLead.y, 4906624, 14, "particle_star");
      }
    }
    handleStallTipOver(reason) {
      this.mode = "stalled";
      audioManager.play("stall_puff");
      this.cameras.main.shake(260, 8e-3);
      this.updateTrainVisuals(true);
      this.spawnSmokePuff(this.trainLead.x, this.trainLead.y - 10);
      this.spawnSmokePuff(this.trainTail.x, this.trainTail.y - 10);
      this.clearStallStars();
      for (let i = 0; i < 3; i++) {
        const star = this.add.image(this.trainLead.x + (i - 1) * 26, this.trainLead.y - 44, "particle_star").setTint(16436245).setScale(0.75).setDepth(85);
        this.worldLayer.add(star);
        this.uiCamera?.ignore(star);
        this.tweens.add({
          targets: star,
          y: star.y - 12,
          angle: 360,
          duration: 900,
          repeat: -1,
          yoyo: true,
          delay: i * 160
        });
        this.stallStars.push(star);
      }
      this.hud.setTip(reason);
      this.hud.showStallModal(reason, this.coasterPhysics.getEnergySnapshot());
      this.syncWindowState();
    }
    handleVictory(thrill, stars) {
      this.mode = "victory";
      this.fireworksActive = true;
      this.fireworkTimer = 0;
      const level = this.getCurrentLevel();
      let newlyUnlocked;
      if (level.unlockPiece && !this.saveData.unlockedPieces.includes(level.unlockPiece)) {
        this.saveData.unlockedPieces.push(level.unlockPiece);
        newlyUnlocked = level.unlockPiece;
        audioManager.play("unlock");
      }
      if (level.id >= this.saveData.unlockedLevel && level.id < LEVELS.length) {
        this.saveData.unlockedLevel = level.id + 1;
      }
      this.saveData.bestScores[level.id] = Math.max(this.saveData.bestScores[level.id] ?? 0, thrill);
      this.saveData.bestStars[level.id] = Math.max(this.saveData.bestStars[level.id] ?? 0, stars);
      saveGameData(this.saveData);
      this.hud.updateLevelInfo(
        level,
        this.saveData.bestStars[level.id],
        this.saveData.bestScores[level.id],
        this.saveData.unlockedLevel
      );
      this.hud.setUnlockedPieces(this.saveData.unlockedPieces);
      this.launchFirework(STATION_X - 40, GROUND_Y - 260);
      this.launchFirework(STATION_X + 45, GROUND_Y - 310);
      const snap = this.coasterPhysics.getEnergySnapshot();
      this.hud.showVictoryModal(
        thrill,
        stars,
        this.coasterPhysics.peakSpeedMs,
        snap.thermalKJ,
        newlyUnlocked,
        this.levelIndex + 1 < LEVELS.length
      );
      this.syncWindowState();
    }
    spawnSmokePuff(x, y) {
      for (let i = 0; i < 12; i++) {
        const ang = Math.PI * 2 * i / 12 + Math.random() * 0.4;
        const dist = 18 + Math.random() * 44;
        const p = this.add.image(x, y, "particle_puff").setScale(0.35 + Math.random() * 0.45).setAlpha(0.92).setDepth(82);
        this.worldLayer.add(p);
        this.uiCamera?.ignore(p);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist - 22,
          scale: p.scale * 1.9,
          alpha: 0,
          duration: 650 + Math.random() * 350,
          ease: "Cubic.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    spawnBurst(x, y, color, count, tex) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.25;
        const spd = 45 + Math.random() * 95;
        const p = this.add.image(x, y, tex).setTint(color).setScale(0.45 + Math.random() * 0.4).setDepth(84);
        this.worldLayer.add(p);
        this.uiCamera?.ignore(p);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(ang) * spd,
          y: y + Math.sin(ang) * spd + 25,
          alpha: 0,
          angle: 180,
          duration: 620 + Math.random() * 360,
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    launchFirework(x, y) {
      audioManager.play("fireworks");
      const palette = [16707722, 16007006, 3718648, 4906624, 12616956, 16486972];
      const c1 = palette[Math.floor(Math.random() * palette.length)];
      const c2 = palette[Math.floor(Math.random() * palette.length)];
      this.spawnBurst(x, y, c1, 16, "particle_star");
      this.spawnBurst(x, y, c2, 12, "particle_spark");
    }
    clearStallStars() {
      for (const s of this.stallStars) s.destroy();
      this.stallStars = [];
    }
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.chainPhase = (this.chainPhase + dt * 2.4) % 10;
      if (this.mode === "edit" || this.coasterPhysics.inLiftPhase) {
        this.drawCoasterTrack();
      }
      this.volcanoTimer += dt;
      if (this.volcanoTimer >= 1.8) {
        this.volcanoTimer = 0;
        const puffX = 520 + Math.random() * 920;
        const puff = this.add.image(puffX, 175, "particle_puff").setScale(0.45).setAlpha(0.28).setScrollFactor(0.35, 0.2).setDepth(2);
        this.worldLayer.add(puff);
        this.uiCamera?.ignore(puff);
        this.tweens.add({
          targets: puff,
          y: 85,
          x: puffX + 35,
          scale: 1.35,
          alpha: 0,
          duration: 2800,
          onComplete: () => puff.destroy()
        });
      }
      if (this.dinoFlashAlpha > 0) {
        this.dinoFlashAlpha = Math.max(0, this.dinoFlashAlpha - dt * 1.1);
      }
      if (this.mode === "riding") {
        this.coasterPhysics.step(dt, {
          onDinoBoost: (dino) => this.triggerDinoCheer(dino),
          onLoopApex: () => audioManager.play("loop_whoosh"),
          onStallStart: (reason) => {
            this.hud.setTip("Uh-oh! Losing Kinetic Energy \u2014 rolling backward!");
            this.coasterPhysics.stallReason = reason;
          },
          onStallTipOver: (reason) => this.handleStallTipOver(reason),
          onFinish: (thrill, stars) => this.handleVictory(thrill, stars)
        });
        this.updateTrainVisuals(this.coasterPhysics.tippedOver);
        this.hud.updateEnergy(this.coasterPhysics.getEnergySnapshot(), this.dinoFlashAlpha);
      }
      if (this.fireworksActive) {
        this.fireworkTimer += dt;
        if (this.fireworkTimer >= 0.75) {
          this.fireworkTimer = 0;
          this.launchFirework(STATION_X - 140 + Math.random() * 260, GROUND_Y - 220 - Math.random() * 160);
        }
      }
      this.syncWindowState();
    }
    layoutViewport(width, height) {
      this.uiCamera?.setSize(width, height);
      this.hud.layout(width, height);
      if (this.mode === "edit" || this.screenState === "title") {
        this.cameras.main.stopFollow();
        const zoomX = width / (WORLD_WIDTH - 40);
        const availH = Math.max(240, height - 125);
        const zoomY = availH / 640;
        const fitZoom = import_phaser3.default.Math.Clamp(Math.min(zoomX, zoomY), 0.38, 1);
        this.cameras.main.setZoom(fitZoom);
        this.cameras.main.centerOn(WORLD_WIDTH / 2, GROUND_Y - 225);
      }
    }
    syncWindowState() {
      if (!window.game) return;
      const snap = this.coasterPhysics.getEnergySnapshot();
      const level = this.getCurrentLevel();
      window.game.state.screen = this.screenState;
      window.game.state.mode = this.mode;
      window.game.state.level = level.id;
      window.game.state.score = this.saveData.bestScores[level.id] ?? 0;
      window.game.state.peKJ = Math.round(snap.peKJ);
      window.game.state.keKJ = Math.round(snap.keKJ);
      window.game.state.thermalKJ = Math.round(snap.thermalKJ);
      window.game.state.speedMs = Number(snap.speedMs.toFixed(2));
      window.game.state.heightM = Number(snap.heightM.toFixed(2));
      window.game.state.stalledReason = this.coasterPhysics.stallReason;
      window.game.state.unlockedPieces = [...this.saveData.unlockedPieces];
      window.game.state.player = {
        x: Math.round(this.trainLead?.x ?? 0),
        y: Math.round(this.trainLead?.y ?? 0),
        vx: Number(snap.speedMs.toFixed(2)),
        vy: 0
      };
    }
    registerWindowGameHandle() {
      window.game = {
        state: {
          screen: this.screenState,
          mode: this.mode,
          level: this.getCurrentLevel().id,
          score: 0,
          lives: 3,
          peKJ: 0,
          keKJ: 0,
          thermalKJ: 0,
          speedMs: 0,
          heightM: 0,
          stalledReason: "",
          unlockedPieces: [...this.saveData.unlockedPieces],
          player: { x: 0, y: 0, vx: 0, vy: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(stepDt);
          }
        },
        pause: () => {
          this.isPaused = true;
        },
        resume: () => {
          this.isPaused = false;
        },
        startRide: () => {
          if (this.screenState === "title") this.startFromTitle();
          this.startTestRide();
        },
        resetTrack: () => this.resetCurrentLevelTrack(),
        selectLevel: (id) => this.loadLevel(id - 1)
      };
      this.syncWindowState();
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
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#1b88d8",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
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
    scene: [BootScene, GameScene]
  };
  new import_phaser4.default.Game(config);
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWJoNVhYNC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9HYW1lU2NlbmUudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvdHJhY2tQaHlzaWNzLnRzIiwgIi4uL3NyYy91aS9IdWRPdmVybGF5LnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcblxuLyoqXG4gKiBQaGFzZXIgNCBUaWxlU3ByaXRlIGhhcmR3YXJlLXJlcGVhdCBwYXRjaCB0byBwcmV2ZW50IDEtMnB4IG1pcG1hcCBib3JkZXIgc2VhbXNcbiAqIHdoZW4gdHJpbGluZWFyIG1pcG1hcHBpbmcgKExJTkVBUl9NSVBNQVBfTElORUFSKSBpcyBlbmFibGVkLlxuICovXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyBhbnkpPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKHRoaXM6IGFueSwgY3R4OiBhbnksIGdvOiBhbnksIGVsOiBhbnkpIHtcbiAgICBvcmlnUnVuLmNhbGwodGhpcywgY3R4LCBnbywgZWwpO1xuICAgIGNvbnN0IGYgPSB0aGlzLmZyYW1lO1xuICAgIGNvbnN0IGdsVGV4ID0gZj8uc291cmNlPy5nbFRleHR1cmU7XG4gICAgY29uc3QgaHdSZXBlYXQgPVxuICAgICAgIWdvLmlzQ3JvcHBlZCAmJlxuICAgICAgZ2xUZXg/LndyYXBTID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBnbFRleD8ud3JhcFQgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGYudTAgPT09IDAgJiZcbiAgICAgIGYudjAgPT09IDEgJiZcbiAgICAgIGYudTEgPT09IDEgJiZcbiAgICAgIGYudjEgPT09IDA7XG4gICAgc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zLndyYXBGcmFtZSA9ICFod1JlcGVhdDtcbiAgICBpZiAoaHdSZXBlYXQpIHtcbiAgICAgIGNvbnN0IHEgPSB0aGlzLnV2TWF0cml4LnF1YWQ7XG4gICAgICBxWzFdID0gMSAtIHFbMV07XG4gICAgICBxWzNdID0gMSAtIHFbM107XG4gICAgICBxWzVdID0gMSAtIHFbNV07XG4gICAgICBxWzddID0gMSAtIHFbN107XG4gICAgfVxuICB9O1xufVxuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxYjg4ZDgnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgfSxcbiAgY2FsbGJhY2tzOiB7XG4gICAgcG9zdEJvb3Q6IChnYW1lOiBQaGFzZXIuR2FtZSkgPT4ge1xuICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0sXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBHYW1lU2NlbmVdLFxufTtcblxubmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgbG9hZFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdCb290U2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsIHdpZHRoLCBoZWlnaHQsIDB4MWI4OGQ4KTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAyMCwgJ0xvYWRpbmcgQ29hc3RlciBQYXJrLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOGRjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzNiMWQwYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIgKyAyOCwgMjgwLCAxOCwgMHgwZjRjODEpLnNldFN0cm9rZVN0eWxlKDMsIDB4ZmZmZmZmKTtcbiAgICBjb25zdCBiYXJGaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiAtIDEzNiwgaGVpZ2h0IC8gMiArIDI4LCA0LCAxMiwgMHhmYmJmMjQpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsIChwOiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCAyNzIgKiBwKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5vbignY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICBiZy5kZXN0cm95KCk7XG4gICAgICBsYWJlbC5kZXN0cm95KCk7XG4gICAgICBiYXJCZy5kZXN0cm95KCk7XG4gICAgICBiYXJGaWxsLmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIC8vIEJhY2tncm91bmRzICYgdGVycmFpblxuICAgIHRoaXMubG9hZC5pbWFnZSgndmFsbGV5X2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy92YWxsZXlfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmZXJuc19taWQnLCAnYXNzZXRzL2JhY2tncm91bmRzL2Zlcm5zX21pZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dyb3VuZF90aWxlJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9ncm91bmRfdGlsZS5wbmcnKTtcblxuICAgIC8vIFNwcml0ZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvYXN0ZXJfY2FyJywgJ2Fzc2V0cy9zcHJpdGVzL2NvYXN0ZXJfY2FyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29hc3Rlcl90YWlsJywgJ2Fzc2V0cy9zcHJpdGVzL2NvYXN0ZXJfdGFpbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Rlc2lnbmVyJywgJ2Fzc2V0cy9zcHJpdGVzL2Rlc2lnbmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGlub19icm9udG8nLCAnYXNzZXRzL3Nwcml0ZXMvZGlub19icm9udG8ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkaW5vX3RyaWtlJywgJ2Fzc2V0cy9zcHJpdGVzL2Rpbm9fdHJpa2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGF0aW9uX2ZpbmlzaCcsICdhc3NldHMvc3ByaXRlcy9zdGF0aW9uX2ZpbmlzaC5wbmcnKTtcblxuICAgIC8vIEFuaW1hdGVkIGRpbm8gY2hlZXIgc3ByaXRlc2hlZXRzICg1MTJ4NTEyIHVuaWZvcm0gY2VsbHMpXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdkaW5vX2Jyb250b19jaGVlcicsICdhc3NldHMvc3ByaXRlcy9kaW5vX2Jyb250b19jaGVlcl84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICAgIGVuZEZyYW1lOiAyNixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2Rpbm9fdHJpa2VfY2hlZXInLCAnYXNzZXRzL3Nwcml0ZXMvZGlub190cmlrZV9jaGVlcl84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICAgIGVuZEZyYW1lOiAyNyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVQYXJ0aWNsZVRleHR1cmVzKCk7XG4gICAgdGhpcy5jcmVhdGVBbmltYXRpb25zKCk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzICYgd2FpdCBicmllZmx5IGZvciBjdXN0b20gZm9udHMgYmVmb3JlIGVudGVyaW5nIEdhbWVTY2VuZVxuICAgIGNvbnN0IGZvbnRzUmVhZHkgPVxuICAgICAgdHlwZW9mIGRvY3VtZW50ICE9PSAndW5kZWZpbmVkJyAmJiBkb2N1bWVudC5mb250cz8ucmVhZHlcbiAgICAgICAgPyBQcm9taXNlLnJhY2UoW2RvY3VtZW50LmZvbnRzLnJlYWR5LCBuZXcgUHJvbWlzZSgocikgPT4gc2V0VGltZW91dChyLCA2MDApKV0pXG4gICAgICAgIDogUHJvbWlzZS5yZXNvbHZlKCk7XG5cbiAgICBQcm9taXNlLmFsbChbbG9hZFNhdmVEYXRhKCksIGZvbnRzUmVhZHldKS50aGVuKChbc2F2ZV0pID0+IHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBzYXZlO1xuICAgICAgYXVkaW9NYW5hZ2VyLmluaXQoc2F2ZS5tdXRlZCk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnLCB7IHNhdmVEYXRhOiB0aGlzLnNhdmVEYXRhLCBzaG93VGl0bGU6IHRydWUgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVBhcnRpY2xlVGV4dHVyZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygncGFydGljbGVfcHVmZicpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSgyNCwgMjQsIDIyKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZTVlN2ViLCAwLjkpO1xuICAgICAgZy5maWxsQ2lyY2xlKDIwLCAyMCwgMTQpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3BhcnRpY2xlX3B1ZmYnLCA0OCwgNDgpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3BhcnRpY2xlX3N0YXInKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBjb25zdCBjeCA9IDE2O1xuICAgICAgY29uc3QgY3kgPSAxNjtcbiAgICAgIGNvbnN0IHB0czogUGhhc2VyLk1hdGguVmVjdG9yMltdID0gW107XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgICAgY29uc3QgciA9IGkgJSAyID09PSAwID8gMTUgOiA2O1xuICAgICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJKSAvIDUgLSBNYXRoLlBJIC8gMjtcbiAgICAgICAgcHRzLnB1c2gobmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoY3ggKyBNYXRoLmNvcyhhKSAqIHIsIGN5ICsgTWF0aC5zaW4oYSkgKiByKSk7XG4gICAgICB9XG4gICAgICBnLmZpbGxQb2ludHMocHRzLCB0cnVlKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdwYXJ0aWNsZV9zdGFyJywgMzIsIDMyKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdwYXJ0aWNsZV9zcGFyaycpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSg4LCA4LCA3KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdwYXJ0aWNsZV9zcGFyaycsIDE2LCAxNik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUFuaW1hdGlvbnMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnYnJvbnRvX2NoZWVyJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnYnJvbnRvX2NoZWVyJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdkaW5vX2Jyb250b19jaGVlcicsIHsgc3RhcnQ6IDAsIGVuZDogMjQgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTIsXG4gICAgICAgIHJlcGVhdDogMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCd0cmlrZV9jaGVlcicpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ3RyaWtlX2NoZWVyJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdkaW5vX3RyaWtlX2NoZWVyJywgeyBzdGFydDogMCwgZW5kOiAyNSB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMixcbiAgICAgICAgcmVwZWF0OiAxLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdsYXVuY2gnXG4gIHwgJ2Rpbm9fY2hlZXInXG4gIHwgJ3N0YWxsX3B1ZmYnXG4gIHwgJ2ZpcmV3b3JrcydcbiAgfCAndW5sb2NrJ1xuICB8ICdsb29wX3dob29zaCc7XG5cbmNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBQYXJ0aWFsPFJlY29yZDxTZnhOYW1lLCBIb3dsPj4gPSB7fTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgaW5pdGlhbGl6ZWQgPSBmYWxzZTtcblxuICBwdWJsaWMgaW5pdChpbml0aWFsTXV0ZWQgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLmluaXRpYWxpemVkKSByZXR1cm47XG4gICAgdGhpcy5pbml0aWFsaXplZCA9IHRydWU7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICBIb3dsZXIubXV0ZSh0aGlzLm11dGVkKTtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9wYXJrX3RoZW1lLm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4zNCxcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICBjb25zdCBmaWxlczogUmVjb3JkPFNmeE5hbWUsIHsgcGF0aDogc3RyaW5nOyB2b2w6IG51bWJlciB9PiA9IHtcbiAgICAgIGNsaWNrOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsIHZvbDogMC41NSB9LFxuICAgICAgbGF1bmNoOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vc2Z4X2xhdW5jaC53YXYnLCB2b2w6IDAuNjUgfSxcbiAgICAgIGRpbm9fY2hlZXI6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfZGlub19jaGVlci53YXYnLCB2b2w6IDAuNzIgfSxcbiAgICAgIHN0YWxsX3B1ZmY6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfc3RhbGxfcHVmZi53YXYnLCB2b2w6IDAuNyB9LFxuICAgICAgZmlyZXdvcmtzOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vc2Z4X2ZpcmV3b3Jrcy53YXYnLCB2b2w6IDAuNjUgfSxcbiAgICAgIHVubG9jazogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL3NmeF91bmxvY2sud2F2Jywgdm9sOiAwLjcgfSxcbiAgICAgIGxvb3Bfd2hvb3NoOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vc2Z4X2xvb3Bfd2hvb3NoLndhdicsIHZvbDogMC41NSB9LFxuICAgIH07XG5cbiAgICBmb3IgKGNvbnN0IFtrZXksIGNmZ10gb2YgT2JqZWN0LmVudHJpZXMoZmlsZXMpIGFzIEFycmF5PFtTZnhOYW1lLCB7IHBhdGg6IHN0cmluZzsgdm9sOiBudW1iZXIgfV0+KSB7XG4gICAgICB0aGlzLnNmeFtrZXldID0gbmV3IEhvd2woe1xuICAgICAgICBzcmM6IFtjZmcucGF0aF0sXG4gICAgICAgIHZvbHVtZTogY2ZnLnZvbCxcbiAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaW5pdGlhbGl6ZWQpIHRoaXMuaW5pdCh0aGlzLm11dGVkKTtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgaWYgKEhvd2xlci5jdHggJiYgSG93bGVyLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICBIb3dsZXIuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZVxuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSAmJiAhdGhpcy5tdXRlZCkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZSBhdXRvcGxheSBibG9ja1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KG5hbWU6IFNmeE5hbWUpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgdGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGggPSB0aGlzLnNmeFtuYW1lXTtcbiAgICBpZiAoaCkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgaC5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gaWdub3JlXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIEhvd2xlci5tdXRlKG11dGVkKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGF1ZGlvTWFuYWdlciA9IG5ldyBBdWRpb01hbmFnZXIoKTtcbiIsICJpbXBvcnQgeyBQaWVjZVR5cGUsIFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2NvYXN0ZXJfZW5lcmd5X2J1aWxkZXJfc2F2ZV92MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCB1bmtub3duPigpO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWRMZXZlbDogMSxcbiAgdW5sb2NrZWRQaWVjZXM6IFsnaGlsbCcsICdkaXAnXSxcbiAgYmVzdFNjb3Jlczoge30sXG4gIGJlc3RTdGFyczoge30sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHZhbGlkUGllY2UocDogdW5rbm93bik6IHAgaXMgUGllY2VUeXBlIHtcbiAgcmV0dXJuIHAgPT09ICdoaWxsJyB8fCBwID09PSAnZGlwJyB8fCBwID09PSAnbG9vcCcgfHwgcCA9PT0gJ2RvdWJsZV9kaXAnIHx8IHAgPT09ICdzdGVlcF9kcm9wJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIGNvbnN0IHIgPSByYXcgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gIGNvbnN0IHVubG9ja2VkUGllY2VzID0gQXJyYXkuaXNBcnJheShyLnVubG9ja2VkUGllY2VzKVxuICAgID8gQXJyYXkuZnJvbShuZXcgU2V0PFBpZWNlVHlwZT4oWydoaWxsJywgJ2RpcCcsIC4uLnIudW5sb2NrZWRQaWVjZXMuZmlsdGVyKHZhbGlkUGllY2UpXSkpXG4gICAgOiBbLi4uREVGQVVMVF9TQVZFLnVubG9ja2VkUGllY2VzXTtcblxuICBjb25zdCBiZXN0U2NvcmVzOiBSZWNvcmQ8bnVtYmVyLCBudW1iZXI+ID0ge307XG4gIGlmIChyLmJlc3RTY29yZXMgJiYgdHlwZW9mIHIuYmVzdFNjb3JlcyA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhyLmJlc3RTY29yZXMpKSB7XG4gICAgICBjb25zdCBpZCA9IE51bWJlcihrKTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoaWQpICYmIE51bWJlci5pc0Zpbml0ZShOdW1iZXIodikpKSB7XG4gICAgICAgIGJlc3RTY29yZXNbaWRdID0gTWF0aC5tYXgoMCwgTnVtYmVyKHYpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBiZXN0U3RhcnM6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7fTtcbiAgaWYgKHIuYmVzdFN0YXJzICYmIHR5cGVvZiByLmJlc3RTdGFycyA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhyLmJlc3RTdGFycykpIHtcbiAgICAgIGNvbnN0IGlkID0gTnVtYmVyKGspO1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZShpZCkgJiYgTnVtYmVyLmlzRmluaXRlKE51bWJlcih2KSkpIHtcbiAgICAgICAgYmVzdFN0YXJzW2lkXSA9IE1hdGgubWluKDMsIE1hdGgubWF4KDAsIE1hdGgucm91bmQoTnVtYmVyKHYpKSkpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICB1bmxvY2tlZExldmVsOiBOdW1iZXIuaXNGaW5pdGUoci51bmxvY2tlZExldmVsKSA/IE1hdGgubWF4KDEsIE1hdGgubWluKDUsIE1hdGgucm91bmQoci51bmxvY2tlZExldmVsISkpKSA6IDEsXG4gICAgdW5sb2NrZWRQaWVjZXMsXG4gICAgYmVzdFNjb3JlcyxcbiAgICBiZXN0U3RhcnMsXG4gICAgbXV0ZWQ6IEJvb2xlYW4oci5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8dW5rbm93bj4oU0FWRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA4MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShyZXN1bHQpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgaWYgKHJhdykgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHJhdykpO1xuICB9IGNhdGNoIHtcbiAgICBpZiAobWVtb3J5RmFsbGJhY2suaGFzKFNBVkVfS0VZKSkge1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShtZW1vcnlGYWxsYmFjay5nZXQoU0FWRV9LRVkpKTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZUdhbWVEYXRhKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBtZW1vcnlGYWxsYmFjay5zZXQoU0FWRV9LRVksIGNsZWFuKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBjbGVhbik7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBmYWxsIHRocm91Z2hcbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oU0FWRV9LRVksIEpTT04uc3RyaW5naWZ5KGNsZWFuKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIHNhbmRib3hlZCBpZnJhbWUgd2l0aG91dCBsb2NhbFN0b3JhZ2U7IG1lbW9yeUZhbGxiYWNrIGhvbGRzIGl0XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHNhbml0aXplU2F2ZShnZXRTbmFwc2hvdCgpKSB9KSwge1xuICAgICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAgfSk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIEdST1VORF9ZLFxuICBMRVZFTFMsXG4gIExJRlRfU1RBUlRfWCxcbiAgTElGVF9UT1BfWCxcbiAgUElFQ0VfTEFCRUxTLFxuICBQWF9QRVJfTUVURVIsXG4gIFNUQVRJT05fSEVJR0hUX00sXG4gIFNUQVRJT05fWCxcbiAgV09STERfV0lEVEgsXG59IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVHYW1lRGF0YSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IENvYXN0ZXJQaHlzaWNzLCBidWlsZFRyYWNrU2FtcGxlcywgbWV0ZXJzVG9ZLCBzYW1wbGVUcmFja0F0UywgeVRvTWV0ZXJzIH0gZnJvbSAnLi4vdHJhY2tQaHlzaWNzJztcbmltcG9ydCB7IERpbm9QbGFjZW1lbnQsIExldmVsQ29uZmlnLCBQaWVjZVR5cGUsIFBsYXlNb2RlLCBTYXZlRGF0YSwgU2NyZWVuU3RhdGUsIFRyYWNrTm9kZSwgVHJhY2tTYW1wbGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRPdmVybGF5IH0gZnJvbSAnLi4vdWkvSHVkT3ZlcmxheSc7XG5cbmludGVyZmFjZSBEaW5vQWN0b3Ige1xuICBjb25maWc6IERpbm9QbGFjZW1lbnQ7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgem9uZVJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG4gIGNoZWVyaW5nOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgSGFuZGxlVmlzdWFsIHtcbiAgbm9kZUlkOiBzdHJpbmc7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgY2lyY2xlOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgc2NyZWVuU3RhdGU6IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBtb2RlOiBQbGF5TW9kZSA9ICdlZGl0JztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcblxuICBwcml2YXRlIHVzZXJOb2RlczogVHJhY2tOb2RlW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZE5vZGVJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ2dpbmdOb2RlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRyYWNrU2FtcGxlczogVHJhY2tTYW1wbGVbXSA9IFtdO1xuICBwcml2YXRlIGNvYXN0ZXJQaHlzaWNzID0gbmV3IENvYXN0ZXJQaHlzaWNzKCk7XG5cbiAgLy8gV29ybGQgbGF5ZXJzXG4gIHByaXZhdGUgd29ybGRMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5MYXllcjtcbiAgcHJpdmF0ZSB1aUNhbWVyYSE6IFBoYXNlci5DYW1lcmFzLlNjZW5lMkQuQ2FtZXJhO1xuICBwcml2YXRlIGJnU2t5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYmdGZXJucyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGdyb3VuZFRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBndWlkZUdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRyYWNrR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGFuZGxlTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGhhbmRsZVZpc3VhbHM6IEhhbmRsZVZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgc3RhdGlvblNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkaW5vQWN0b3JzOiBEaW5vQWN0b3JbXSA9IFtdO1xuXG4gIC8vIENvYXN0ZXIgdHJhaW4gKDIgY291cGxlZCBjYXJzKVxuICBwcml2YXRlIHRyYWluTGVhZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0cmFpblRhaWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhbGxTdGFyczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcblxuICAvLyBQYXJ0aWNsZXMgJiBkeW5hbWljIFZGWFxuICBwcml2YXRlIHZvbGNhbm9UaW1lciA9IDA7XG4gIHByaXZhdGUgZmlyZXdvcmtUaW1lciA9IDA7XG4gIHByaXZhdGUgZmlyZXdvcmtzQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgZGlub0ZsYXNoQWxwaGEgPSAwO1xuICBwcml2YXRlIGNoYWluUGhhc2UgPSAwO1xuXG4gIC8vIEhVRCAmIGxpZmVjeWNsZVxuICBwcml2YXRlIGh1ZCE6IEh1ZE92ZXJsYXk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZDogKChzaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0dhbWVTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YT86IHsgc2F2ZURhdGE/OiBTYXZlRGF0YTsgc2hvd1RpdGxlPzogYm9vbGVhbiB9KTogdm9pZCB7XG4gICAgdGhpcy5zYXZlRGF0YSA9IGRhdGE/LnNhdmVEYXRhID8gc3RydWN0dXJlZENsb25lKGRhdGEuc2F2ZURhdGEpIDogc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9IGRhdGE/LnNob3dUaXRsZSA9PT0gZmFsc2UgPyAncGxheWluZycgOiAndGl0bGUnO1xuICAgIHRoaXMubW9kZSA9ICdlZGl0JztcbiAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nTm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLmZpcmV3b3Jrc0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZGlub0ZsYXNoQWxwaGEgPSAwO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMmVhM2YyJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0Qm91bmRzKDAsIC0xODAsIFdPUkxEX1dJRFRILCBHUk9VTkRfWSArIDQ4MCk7XG5cbiAgICAvLyBEZWRpY2F0ZWQgd29ybGQgbGF5ZXIgc28gdWlDYW1lcmEgY2FuIGNsZWFubHkgaWdub3JlIGFsbCB3b3JsZCBvYmplY3RzICYgVkZYXG4gICAgdGhpcy53b3JsZExheWVyID0gdGhpcy5hZGQubGF5ZXIoKTtcblxuICAgIC8vIDEuIFByZWhpc3RvcmljIHZhbGxleSBza3ksIGZlcm5zIHBhcmFsbGF4LCBhbmQgc2VhbWxlc3MgZ3JvdW5kXG4gICAgdGhpcy5iZ1NreSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZShXT1JMRF9XSURUSCAvIDIsIEdST1VORF9ZIC0gMTQwLCBXT1JMRF9XSURUSCArIDE2MDAsIDEwMjQsICd2YWxsZXlfYmcnKVxuICAgICAgLnNldFRpbGVTY2FsZSgwLjc1LCAwLjc1KVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwLjM1LCAwLjIpXG4gICAgICAuc2V0RGVwdGgoMCk7XG5cbiAgICB0aGlzLmJnRmVybnMgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoV09STERfV0lEVEggLyAyLCBHUk9VTkRfWSAtIDcyLCBXT1JMRF9XSURUSCArIDE2MDAsIDIyMCwgJ2Zlcm5zX21pZCcpXG4gICAgICAuc2V0VGlsZVNjYWxlKDAuMzIsIDAuMzIpXG4gICAgICAuc2V0QWxwaGEoMC43OClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMC43LCAwLjg1KVxuICAgICAgLnNldERlcHRoKDUpO1xuXG4gICAgLy8gU29saWQgd2FybSBzb2lsIGJlbG93IHRoZSBob3Jpem9udGFsIGdyb3VuZCBzdHJpcCBzbyBncmFzcyBuZXZlciB0aWxlcyB2ZXJ0aWNhbGx5XG4gICAgY29uc3QgZGVlcFNvaWwgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShXT1JMRF9XSURUSCAvIDIsIEdST1VORF9ZICsgMzQwLCBXT1JMRF9XSURUSCArIDE2MDAsIDUwMCwgMHg5YjNlMTkpXG4gICAgICAuc2V0RGVwdGgoMTQpO1xuXG4gICAgdGhpcy5ncm91bmRUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKFdPUkxEX1dJRFRIIC8gMiwgR1JPVU5EX1kgKyAxMjIsIFdPUkxEX1dJRFRIICsgMTYwMCwgMjUyLCAnZ3JvdW5kX3RpbGUnKVxuICAgICAgLnNldFRpbGVTY2FsZSgwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyAyLiBFbmVyZ3kgY2VpbGluZyBndWlkZSAmIHN0ZWVsIGNvYXN0ZXIgdHJhY2sgZ3JhcGhpY3NcbiAgICB0aGlzLmd1aWRlR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLnRyYWNrR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMwKTtcblxuICAgIC8vIDMuIEZlc3RpdmUgRmluaXNoIFN0YXRpb24gUGF2aWxpb25cbiAgICB0aGlzLnN0YXRpb25TcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKFNUQVRJT05fWCwgR1JPVU5EX1kgKyA4LCAnc3RhdGlvbl9maW5pc2gnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0U2NhbGUoMC40NilcbiAgICAgIC5zZXREZXB0aCgyNSk7XG5cbiAgICAvLyA0LiBDb2FzdGVyIFRyYWluIChMZWFkICsgVGFpbCBjYXJzKVxuICAgIHRoaXMudHJhaW5UYWlsID0gdGhpcy5hZGQuaW1hZ2UoTElGVF9TVEFSVF9YLCBHUk9VTkRfWSAtIDYwLCAnY29hc3Rlcl90YWlsJykuc2V0U2NhbGUoMC4yNCkuc2V0T3JpZ2luKDAuNSwgMC44NCkuc2V0RGVwdGgoNDIpO1xuICAgIHRoaXMudHJhaW5MZWFkID0gdGhpcy5hZGQuaW1hZ2UoTElGVF9TVEFSVF9YICsgNDYsIEdST1VORF9ZIC0gNjAsICdjb2FzdGVyX2NhcicpLnNldFNjYWxlKDAuMjQpLnNldE9yaWdpbigwLjUsIDAuODQpLnNldERlcHRoKDQzKTtcblxuICAgIC8vIDUuIEludGVyYWN0aXZlIHRyYWNrIGhhbmRsZSBsYXllclxuICAgIHRoaXMuaGFuZGxlTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApO1xuXG4gICAgY29uc3Qgc3RhdGljV29ybGQgPSBbXG4gICAgICB0aGlzLmJnU2t5LFxuICAgICAgdGhpcy5iZ0Zlcm5zLFxuICAgICAgZGVlcFNvaWwsXG4gICAgICB0aGlzLmdyb3VuZFRpbGUsXG4gICAgICB0aGlzLmd1aWRlR3JhcGhpY3MsXG4gICAgICB0aGlzLnRyYWNrR3JhcGhpY3MsXG4gICAgICB0aGlzLnN0YXRpb25TcHJpdGUsXG4gICAgICB0aGlzLnRyYWluVGFpbCxcbiAgICAgIHRoaXMudHJhaW5MZWFkLFxuICAgICAgdGhpcy5oYW5kbGVMYXllcixcbiAgICBdO1xuICAgIHRoaXMud29ybGRMYXllci5hZGQoc3RhdGljV29ybGQpO1xuXG4gICAgLy8gNi4gSFVEIE92ZXJsYXkgcmVuZGVyZWQgb24gZGVkaWNhdGVkIDE6MSBVSSBjYW1lcmEgKHVuYWZmZWN0ZWQgYnkgd29ybGQgem9vbS9zaGFrZSlcbiAgICB0aGlzLmh1ZCA9IG5ldyBIdWRPdmVybGF5KHRoaXMsIHtcbiAgICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0RnJvbVRpdGxlKCksXG4gICAgICBvblRvZ2dsZVJpZGU6ICgpID0+IHRoaXMudG9nZ2xlUmlkZU1vZGUoKSxcbiAgICAgIG9uUmVzZXRUcmFjazogKCkgPT4gdGhpcy5yZXNldEN1cnJlbnRMZXZlbFRyYWNrKCksXG4gICAgICBvbkFkZFBpZWNlOiAocGllY2UpID0+IHRoaXMuaW5zZXJ0VHJhY2tQaWVjZShwaWVjZSksXG4gICAgICBvbkRlbGV0ZVNlbGVjdGVkTm9kZTogKCkgPT4gdGhpcy5kZWxldGVTZWxlY3RlZE5vZGUoKSxcbiAgICAgIG9uQWRqdXN0TG9vcFJhZGl1czogKGRlbHRhKSA9PiB0aGlzLmFkanVzdFNlbGVjdGVkTG9vcFJhZGl1cyhkZWx0YSksXG4gICAgICBvbkNoYW5nZUxldmVsOiAoZGVsdGEpID0+IHRoaXMuY2hhbmdlTGV2ZWwoZGVsdGEpLFxuICAgICAgb25OZXh0TGV2ZWw6ICgpID0+IHRoaXMuYWR2YW5jZVRvTmV4dExldmVsKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpLFxuICAgIH0pO1xuICAgIHRoaXMuaHVkLnNldE11dGVkKHRoaXMuc2F2ZURhdGEubXV0ZWQpO1xuICAgIHRoaXMuaHVkLnNob3dUaXRsZSh0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnKTtcblxuICAgIHRoaXMudWlDYW1lcmEgPSB0aGlzLmNhbWVyYXMuYWRkKDAsIDAsIHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0LCBmYWxzZSwgJ3VpQ2FtZXJhJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uaWdub3JlKFt0aGlzLmh1ZC5odWRSb290LCB0aGlzLmh1ZC50aXRsZVJvb3QsIHRoaXMuaHVkLm1vZGFsUm9vdF0pO1xuICAgIHRoaXMudWlDYW1lcmEuaWdub3JlKHN0YXRpY1dvcmxkKTtcbiAgICB0aGlzLnVpQ2FtZXJhLmlnbm9yZSh0aGlzLndvcmxkTGF5ZXIpO1xuXG4gICAgLy8gNy4gUG9pbnRlciAmIGtleWJvYXJkIGlucHV0IGZvciBzY3VscHRpbmcgKyBzaG9ydGN1dHNcbiAgICB0aGlzLnNldHVwSW5wdXRzKCk7XG5cbiAgICAvLyA4LiBMb2FkIGluaXRpYWwgbGV2ZWxcbiAgICB0aGlzLmxvYWRMZXZlbChNYXRoLm1pbih0aGlzLmxldmVsSW5kZXgsIExFVkVMUy5sZW5ndGggLSAxKSk7XG5cbiAgICAvLyA5LiBMYXlvdXQgJiByZXNpemUgbGlzdGVuZXJcbiAgICB0aGlzLmxheW91dFZpZXdwb3J0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zeXMuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXlvdXRWaWV3cG9ydChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICAvLyAxMC4gQXV0by1zYXZlICYgY2xlYW51cCBvbiBzaHV0ZG93blxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlRGF0YSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgICB0aGlzLm9uUmVzaXplQm91bmQgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIDExLiBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93R2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0RnJvbVRpdGxlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLm1vZGUgIT09ICdlZGl0JykgcmV0dXJuO1xuXG4gICAgICAvLyBJZ25vcmUgY2xpY2tzIGluIHRvcCBIVUQgb3IgYm90dG9tIGRvY2tcbiAgICAgIGlmIChwb2ludGVyLnkgPCAxMTAgfHwgcG9pbnRlci55ID4gdGhpcy5zY2FsZS5oZWlnaHQgLSA5MikgcmV0dXJuO1xuXG4gICAgICAvLyBDaGVjayBpZiBjbGlja2luZyBuZWFyIGFuIGV4aXN0aW5nIHNwbGluZSBzZWdtZW50IHRvIGluc2VydCBhIG5ldyBoYW5kbGVcbiAgICAgIGNvbnN0IHdwID0gdGhpcy5jYW1lcmFzLm1haW4uZ2V0V29ybGRQb2ludChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBpZiAod3AueCA+IExJRlRfVE9QX1ggKyA0NSAmJiB3cC54IDwgU1RBVElPTl9YIC0gMTM1ICYmIHdwLnkgPiA3MCAmJiB3cC55IDwgR1JPVU5EX1kgLSAyNSkge1xuICAgICAgICAvLyBDaGVjayB3ZSBkaWRuJ3QgY2xpY2sgcmlnaHQgb24gYW4gZXhpc3RpbmcgaGFuZGxlXG4gICAgICAgIGNvbnN0IG5lYXJIYW5kbGUgPSB0aGlzLnVzZXJOb2Rlcy5zb21lKChuKSA9PiBNYXRoLmh5cG90KG4ueCAtIHdwLngsIG4ueSAtIHdwLnkpIDwgMzQpO1xuICAgICAgICBpZiAoIW5lYXJIYW5kbGUgJiYgdGhpcy51c2VyTm9kZXMubGVuZ3RoIDwgMTApIHtcbiAgICAgICAgICAvLyBPbmx5IGluc2VydCBpZiBjbGljayBpcyBjbG9zZSB0byB0aGUgdHJhY2sgY3VydmUgKHdpdGhpbiA0MnB4KVxuICAgICAgICAgIGNvbnN0IG5lYXJUcmFjayA9IHRoaXMudHJhY2tTYW1wbGVzLnNvbWUoKHMpID0+IE1hdGguaHlwb3Qocy54IC0gd3AueCwgcy55IC0gd3AueSkgPCA0Mik7XG4gICAgICAgICAgaWYgKG5lYXJUcmFjaykge1xuICAgICAgICAgICAgY29uc3QgbmV3Tm9kZTogVHJhY2tOb2RlID0ge1xuICAgICAgICAgICAgICBpZDogYG5fJHtEYXRlLm5vdygpfV8ke01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDk5OSl9YCxcbiAgICAgICAgICAgICAgeDogTWF0aC5yb3VuZCh3cC54KSxcbiAgICAgICAgICAgICAgeTogTWF0aC5yb3VuZCh3cC55KSxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICB0aGlzLnVzZXJOb2Rlcy5wdXNoKG5ld05vZGUpO1xuICAgICAgICAgICAgdGhpcy51c2VyTm9kZXMuc29ydCgoYSwgYikgPT4gYS54IC0gYi54KTtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBuZXdOb2RlLmlkO1xuICAgICAgICAgICAgdGhpcy5kcmFnZ2luZ05vZGVJZCA9IG5ld05vZGUuaWQ7XG4gICAgICAgICAgICBhdWRpb01hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgICAgICAgIHRoaXMucmVidWlsZFRyYWNrQW5kSGFuZGxlcygpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLm1vZGUgIT09ICdlZGl0JyB8fCAhdGhpcy5kcmFnZ2luZ05vZGVJZCB8fCAhcG9pbnRlci5pc0Rvd24pIHJldHVybjtcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLnVzZXJOb2Rlcy5maW5kKChuKSA9PiBuLmlkID09PSB0aGlzLmRyYWdnaW5nTm9kZUlkKTtcbiAgICAgIGlmICghbm9kZSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCB3cCA9IHRoaXMuY2FtZXJhcy5tYWluLmdldFdvcmxkUG9pbnQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgbm9kZS54ID0gUGhhc2VyLk1hdGguQ2xhbXAod3AueCwgTElGVF9UT1BfWCArIDU1LCBTVEFUSU9OX1ggLSAxNDApO1xuICAgICAgY29uc3QgbWluWSA9IG5vZGUubG9vcFJhZGl1cyA/IDY1ICsgbm9kZS5sb29wUmFkaXVzICogMiA6IDcwO1xuICAgICAgbm9kZS55ID0gUGhhc2VyLk1hdGguQ2xhbXAod3AueSwgbWluWSwgR1JPVU5EX1kgLSAzMCk7XG4gICAgICB0aGlzLnVzZXJOb2Rlcy5zb3J0KChhLCBiKSA9PiBhLnggLSBiLngpO1xuICAgICAgdGhpcy5yZWJ1aWxkVHJhY2tBbmRIYW5kbGVzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYWdnaW5nTm9kZUlkID0gbnVsbDtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnN0YXJ0RnJvbVRpdGxlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRvZ2dsZVJpZGVNb2RlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRGcm9tVGl0bGUoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1SJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnJlc2V0Q3VycmVudExldmVsVHJhY2soKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1ERUxFVEUnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnICYmIHRoaXMubW9kZSA9PT0gJ2VkaXQnKSB7XG4gICAgICAgIHRoaXMuZGVsZXRlU2VsZWN0ZWROb2RlKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRMZXZlbCgpOiBMZXZlbENvbmZpZyB7XG4gICAgcmV0dXJuIExFVkVMU1t0aGlzLmxldmVsSW5kZXhdID8/IExFVkVMU1swXTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEZyb21UaXRsZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAncGxheWluZyc7XG4gICAgdGhpcy5odWQuc2hvd1RpdGxlKGZhbHNlKTtcbiAgICB0aGlzLmxheW91dFZpZXdwb3J0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IFBoYXNlci5NYXRoLkNsYW1wKGluZGV4LCAwLCBMRVZFTFMubGVuZ3RoIC0gMSk7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMubW9kZSA9ICdlZGl0JztcbiAgICB0aGlzLmZpcmV3b3Jrc0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuaHVkLmhpZGVNb2RhbCgpO1xuXG4gICAgLy8gRW5zdXJlIGxvb3AgaXMgdW5sb2NrZWQgYXV0b21hdGljYWxseSBpZiB0aGUgbGV2ZWwgcmVxdWlyZXMvc3RhcnRzIHdpdGggb25lXG4gICAgaWYgKGxldmVsLnJlcXVpcmVMb29wICYmICF0aGlzLnNhdmVEYXRhLnVubG9ja2VkUGllY2VzLmluY2x1ZGVzKCdsb29wJykpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRQaWVjZXMucHVzaCgnbG9vcCcpO1xuICAgIH1cblxuICAgIHRoaXMudXNlck5vZGVzID0gbGV2ZWwuaW5pdGlhbE5vZGVzLm1hcCgobiwgaSkgPT4gKHtcbiAgICAgIGlkOiBgaW5pdF8ke2l9YCxcbiAgICAgIHg6IG4ueCxcbiAgICAgIHk6IG1ldGVyc1RvWShuLnlPZmZzZXRNKSxcbiAgICAgIGxvb3BSYWRpdXM6IG4ubG9vcFJhZGl1cyxcbiAgICB9KSk7XG4gICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IHRoaXMudXNlck5vZGVzWzBdPy5pZCA/PyBudWxsO1xuXG4gICAgdGhpcy5zcGF3bkRpbm9zYXVycyhsZXZlbCk7XG4gICAgdGhpcy5yZWJ1aWxkVHJhY2tBbmRIYW5kbGVzKCk7XG4gICAgdGhpcy5yZXNldFRyYWluVG9TdGFydCgpO1xuXG4gICAgdGhpcy5odWQudXBkYXRlTGV2ZWxJbmZvKFxuICAgICAgbGV2ZWwsXG4gICAgICB0aGlzLnNhdmVEYXRhLmJlc3RTdGFyc1tsZXZlbC5pZF0gPz8gMCxcbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3Jlc1tsZXZlbC5pZF0gPz8gMCxcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbFxuICAgICk7XG4gICAgdGhpcy5odWQuc2V0VW5sb2NrZWRQaWVjZXModGhpcy5zYXZlRGF0YS51bmxvY2tlZFBpZWNlcyk7XG4gICAgdGhpcy5odWQuc2V0TW9kZSgnZWRpdCcsIGxldmVsLnRpcCk7XG4gICAgdGhpcy51cGRhdGVTZWxlY3Rpb25IdWQoKTtcbiAgICB0aGlzLmxheW91dFZpZXdwb3J0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRpbm9zYXVycyhsZXZlbDogTGV2ZWxDb25maWcpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kaW5vQWN0b3JzKSB7XG4gICAgICBkLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICBkLnpvbmVSaW5nLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5kaW5vQWN0b3JzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGNmZyBvZiBsZXZlbC5kaW5vcykge1xuICAgICAgY29uc3Qga2V5ID0gY2ZnLmtpbmQgPT09ICdicm9udG8nID8gJ2Rpbm9fYnJvbnRvJyA6ICdkaW5vX3RyaWtlJztcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IGNmZy5raW5kID09PSAnYnJvbnRvJyA/IDAuMzYgOiAwLjM0O1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLnNwcml0ZShjZmcueCwgR1JPVU5EX1kgKyA4LCBrZXkpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgICAuc2V0U2NhbGUoYmFzZVNjYWxlKVxuICAgICAgICAuc2V0RGVwdGgoMjQpO1xuXG4gICAgICBjb25zdCB6b25lUmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpO1xuICAgICAgem9uZVJpbmcubGluZVN0eWxlKDMsIDB4NGFkZTgwLCAwLjU1KTtcbiAgICAgIHpvbmVSaW5nLnN0cm9rZUNpcmNsZShjZmcueCwgR1JPVU5EX1kgLSA1OCwgY2ZnLnJhZGl1cyk7XG4gICAgICB6b25lUmluZy5maWxsU3R5bGUoMHg0YWRlODAsIDAuMDgpO1xuICAgICAgem9uZVJpbmcuZmlsbENpcmNsZShjZmcueCwgR1JPVU5EX1kgLSA1OCwgY2ZnLnJhZGl1cyk7XG5cbiAgICAgIHRoaXMud29ybGRMYXllci5hZGQoW3pvbmVSaW5nLCBzcHJpdGVdKTtcbiAgICAgIHRoaXMudWlDYW1lcmE/Lmlnbm9yZShbem9uZVJpbmcsIHNwcml0ZV0pO1xuICAgICAgdGhpcy5kaW5vQWN0b3JzLnB1c2goeyBjb25maWc6IGNmZywgc3ByaXRlLCB6b25lUmluZywgYmFzZVNjYWxlLCBjaGVlcmluZzogZmFsc2UgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVHJhY2tBbmRIYW5kbGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLnRyYWNrU2FtcGxlcyA9IGJ1aWxkVHJhY2tTYW1wbGVzKGxldmVsLmxpZnRIZWlnaHRNLCB0aGlzLnVzZXJOb2Rlcyk7XG4gICAgdGhpcy5kcmF3RW5lcmd5R3VpZGUobGV2ZWwpO1xuICAgIHRoaXMuZHJhd0NvYXN0ZXJUcmFjaygpO1xuICAgIHRoaXMucmVidWlsZEhhbmRsZVZpc3VhbHMoKTtcbiAgICBpZiAodGhpcy5tb2RlID09PSAnZWRpdCcpIHtcbiAgICAgIHRoaXMucmVzZXRUcmFpblRvU3RhcnQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdFbmVyZ3lHdWlkZShsZXZlbDogTGV2ZWxDb25maWcpOiB2b2lkIHtcbiAgICB0aGlzLmd1aWRlR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5tb2RlICE9PSAnZWRpdCcpIHJldHVybjtcblxuICAgIGNvbnN0IHN0YXJ0WSA9IG1ldGVyc1RvWShsZXZlbC5saWZ0SGVpZ2h0TSk7XG4gICAgLy8gRGFzaGVkIGdvbGRlbiBsaW5lIHNob3dpbmcgTWF4IEdyYXZpdGF0aW9uYWwgUG90ZW50aWFsIEVuZXJneSBoZWlnaHQgKHdpdGggZ2VudGxlIGZyaWN0aW9uIHNsb3BlKVxuICAgIHRoaXMuZ3VpZGVHcmFwaGljcy5saW5lU3R5bGUoMi41LCAweGZlZjA4YSwgMC44NSk7XG4gICAgY29uc3QgZGFzaExlbiA9IDE0O1xuICAgIGNvbnN0IGdhcExlbiA9IDEwO1xuICAgIGZvciAobGV0IHggPSBMSUZUX1RPUF9YOyB4IDwgU1RBVElPTl9YIC0gNDA7IHggKz0gZGFzaExlbiArIGdhcExlbikge1xuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSAoeCAtIExJRlRfVE9QX1gpIC8gKFNUQVRJT05fWCAtIExJRlRfVE9QX1gpO1xuICAgICAgY29uc3QgeTEgPSBzdGFydFkgKyBwcm9ncmVzcyAqIDM0OyAvLyBzdWJ0bGUgdGhlcm1hbCBmcmljdGlvbiBkcm9wIGd1aWRlXG4gICAgICBjb25zdCB5MiA9IHN0YXJ0WSArIE1hdGgubWluKDEsIHByb2dyZXNzICsgZGFzaExlbiAvIChTVEFUSU9OX1ggLSBMSUZUX1RPUF9YKSkgKiAzNDtcbiAgICAgIHRoaXMuZ3VpZGVHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZ3VpZGVHcmFwaGljcy5tb3ZlVG8oeCwgeTEpO1xuICAgICAgdGhpcy5ndWlkZUdyYXBoaWNzLmxpbmVUbyhNYXRoLm1pbihTVEFUSU9OX1ggLSA0MCwgeCArIGRhc2hMZW4pLCB5Mik7XG4gICAgICB0aGlzLmd1aWRlR3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvYXN0ZXJUcmFjaygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy50cmFja0dyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBzYW1wbGVzID0gdGhpcy50cmFja1NhbXBsZXM7XG4gICAgaWYgKHNhbXBsZXMubGVuZ3RoIDwgMikgcmV0dXJuO1xuXG4gICAgLy8gMS4gVGVhbCBzdGVlbCBzdXBwb3J0IGNvbHVtbnMgZG93biB0byBHUk9VTkRfWVxuICAgIGxldCBsYXN0UGlsbGFyWCA9IC05OTk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzYW1wbGVzLmxlbmd0aDsgaSArPSA2KSB7XG4gICAgICBjb25zdCBwdCA9IHNhbXBsZXNbaV07XG4gICAgICBpZiAocHQuaXNMb29wKSBjb250aW51ZTtcbiAgICAgIGlmIChwdC54IC0gbGFzdFBpbGxhclggPCAxMDgpIGNvbnRpbnVlO1xuICAgICAgaWYgKHB0LnkgPiBHUk9VTkRfWSAtIDMwKSBjb250aW51ZTtcbiAgICAgIGxhc3RQaWxsYXJYID0gcHQueDtcblxuICAgICAgLy8gTWFpbiBwaWxsYXIgKyBzdWJ0bGUgZGlhZ29uYWwgYnJhY2VcbiAgICAgIGcubGluZVN0eWxlKDcsIDB4MGY3NjZlLCAwLjkyKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwdC54LCBwdC55ICsgOCk7XG4gICAgICBnLmxpbmVUbyhwdC54LCBHUk9VTkRfWSArIDYpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGcubGluZVN0eWxlKDMsIDB4NWVlYWQ0LCAwLjY1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwdC54IC0gMiwgcHQueSArIDgpO1xuICAgICAgZy5saW5lVG8ocHQueCAtIDIsIEdST1VORF9ZICsgNCk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQ29uY3JldGUgZm9vdGluZyBibG9ja1xuICAgICAgZy5maWxsU3R5bGUoMHg2NDc0OGIsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QocHQueCAtIDEwLCBHUk9VTkRfWSAtIDQsIDIwLCAxMiwgMyk7XG4gICAgfVxuXG4gICAgLy8gMi4gVHJhY2sgc3BpbmUgKHN1bm55IHllbGxvdyB0dWJ1bGFyIGJhY2tib25lIG9mZnNldCBzbGlnaHRseSBiZWxvdyB0b3AgcmFpbClcbiAgICBnLmxpbmVTdHlsZSg5LCAweDdjMmQxMiwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhzYW1wbGVzWzBdLngsIHNhbXBsZXNbMF0ueSArIDgpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc2FtcGxlcy5sZW5ndGg7IGkrKykge1xuICAgICAgZy5saW5lVG8oc2FtcGxlc1tpXS54LCBzYW1wbGVzW2ldLnkgKyA4KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICBnLmxpbmVTdHlsZSg1LCAweGZhY2MxNSwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhzYW1wbGVzWzBdLngsIHNhbXBsZXNbMF0ueSArIDgpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc2FtcGxlcy5sZW5ndGg7IGkrKykge1xuICAgICAgZy5saW5lVG8oc2FtcGxlc1tpXS54LCBzYW1wbGVzW2ldLnkgKyA4KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyAzLiBDcm9zcy10aWVzIGV2ZXJ5IH4xOHB4XG4gICAgZy5saW5lU3R5bGUoMi41LCAweDQ1MWEwMywgMC45KTtcbiAgICBsZXQgbGFzdFRpZVMgPSAtMTAwO1xuICAgIGZvciAoY29uc3QgcHQgb2Ygc2FtcGxlcykge1xuICAgICAgaWYgKHB0LnMgLSBsYXN0VGllUyA+PSAxOCkge1xuICAgICAgICBsYXN0VGllUyA9IHB0LnM7XG4gICAgICAgIGNvbnN0IG54ID0gLXB0LmR5O1xuICAgICAgICBjb25zdCBueSA9IHB0LmR4O1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhwdC54LCBwdC55KTtcbiAgICAgICAgZy5saW5lVG8ocHQueCArIG54ICogOSwgcHQueSArIG55ICogOSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEJyaWdodCBmZXN0aXZlIHJlZCBzdGVlbCB1cHBlciByYWlsICh3aXRoIGRhcmsgb3V0bGluZSlcbiAgICBnLmxpbmVTdHlsZSg5LCAweDQ1MGEwYSwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhzYW1wbGVzWzBdLngsIHNhbXBsZXNbMF0ueSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBzYW1wbGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBnLmxpbmVUbyhzYW1wbGVzW2ldLngsIHNhbXBsZXNbaV0ueSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgZy5saW5lU3R5bGUoNSwgMHhlZjQ0NDQsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oc2FtcGxlc1swXS54LCBzYW1wbGVzWzBdLnkpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgc2FtcGxlcy5sZW5ndGg7IGkrKykge1xuICAgICAgZy5saW5lVG8oc2FtcGxlc1tpXS54LCBzYW1wbGVzW2ldLnkpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIDUuIFNwZWN1bGFyIGhpZ2hsaWdodCBvbiB1cHBlciByYWlsXG4gICAgZy5saW5lU3R5bGUoMiwgMHhmY2E1YTUsIDAuOCk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhzYW1wbGVzWzBdLngsIHNhbXBsZXNbMF0ueSAtIDEuNSk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPCBzYW1wbGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBnLmxpbmVUbyhzYW1wbGVzW2ldLngsIHNhbXBsZXNbaV0ueSAtIDEuNSk7XG4gICAgfVxuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gNi4gTGlmdCBoaWxsIGNoYWluLWxpZnQgY2hldnJvbnNcbiAgICBnLmxpbmVTdHlsZSgzLCAweGZlZjA4YSwgMC45NSk7XG4gICAgY29uc3QgbGlmdExlbiA9IE1hdGguaHlwb3QoTElGVF9UT1BfWCAtIExJRlRfU1RBUlRfWCwgbWV0ZXJzVG9ZKHRoaXMuZ2V0Q3VycmVudExldmVsKCkubGlmdEhlaWdodE0pIC0gbWV0ZXJzVG9ZKDQuNSkpO1xuICAgIGNvbnN0IGxpZnRTdGFydFkgPSBtZXRlcnNUb1koNC41KTtcbiAgICBjb25zdCBsaWZ0VG9wWSA9IG1ldGVyc1RvWSh0aGlzLmdldEN1cnJlbnRMZXZlbCgpLmxpZnRIZWlnaHRNKTtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGguZmxvb3IobGlmdExlbiAvIDI4KTtcbiAgICBmb3IgKGxldCBrID0gMDsgayA8IHN0ZXBzOyBrKyspIHtcbiAgICAgIGNvbnN0IHQgPSAoKGsgKyB0aGlzLmNoYWluUGhhc2UpICUgc3RlcHMpIC8gc3RlcHM7XG4gICAgICBjb25zdCBjeCA9IExJRlRfU1RBUlRfWCArIChMSUZUX1RPUF9YIC0gTElGVF9TVEFSVF9YKSAqIHQ7XG4gICAgICBjb25zdCBjeSA9IGxpZnRTdGFydFkgKyAobGlmdFRvcFkgLSBsaWZ0U3RhcnRZKSAqIHQ7XG4gICAgICBnLmZpbGxTdHlsZSgweGZlZjA4YSwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoY3gsIGN5ICsgNCwgMyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkSGFuZGxlVmlzdWFscygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGh2IG9mIHRoaXMuaGFuZGxlVmlzdWFscykge1xuICAgICAgaHYuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5oYW5kbGVWaXN1YWxzID0gW107XG5cbiAgICBpZiAodGhpcy5tb2RlICE9PSAnZWRpdCcpIHJldHVybjtcblxuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLnVzZXJOb2Rlcykge1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IG5vZGUuaWQgPT09IHRoaXMuc2VsZWN0ZWROb2RlSWQ7XG4gICAgICBjb25zdCBpc0xvb3AgPSBCb29sZWFuKG5vZGUubG9vcFJhZGl1cyAmJiBub2RlLmxvb3BSYWRpdXMgPj0gNDApO1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKG5vZGUueCwgbm9kZS55KTtcbiAgICAgIGNvbnN0IGNpcmNsZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAgIGNvbnN0IHJhZGl1cyA9IGlzU2VsZWN0ZWQgPyAxOSA6IDE2O1xuICAgICAgY2lyY2xlLmZpbGxTdHlsZShpc0xvb3AgPyAweGVmNDQ0NCA6IDB4ZmFjYzE1LCAxKTtcbiAgICAgIGNpcmNsZS5maWxsQ2lyY2xlKDAsIDAsIHJhZGl1cyk7XG4gICAgICBjaXJjbGUubGluZVN0eWxlKDQsIGlzU2VsZWN0ZWQgPyAweGZmZmZmZiA6IDB4NDUxYTAzLCAxKTtcbiAgICAgIGNpcmNsZS5zdHJva2VDaXJjbGUoMCwgMCwgcmFkaXVzKTtcbiAgICAgIGNpcmNsZS5maWxsU3R5bGUoMHhmZmZmZmYsIDAuNDUpO1xuICAgICAgY2lyY2xlLmZpbGxDaXJjbGUoLTQsIC01LCA1KTtcblxuICAgICAgY29uc3QgaE0gPSBNYXRoLnJvdW5kKHlUb01ldGVycyhub2RlLnkpKTtcbiAgICAgIGNvbnN0IHRhZyA9IGlzTG9vcCA/IGBMT09QXFxuJHtNYXRoLnJvdW5kKChub2RlLmxvb3BSYWRpdXMgPz8gODApIC8gUFhfUEVSX01FVEVSKX1tYCA6IGAke2hNfW1gO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtMjgsIHRhZywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2U6ICcjNDUxYTAzJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW2NpcmNsZSwgbGFiZWxdKTtcbiAgICAgIGNvbnN0IGhpdENpcmNsZSA9IG5ldyBQaGFzZXIuR2VvbS5DaXJjbGUoMCwgMCwgMjgpO1xuICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKGhpdENpcmNsZSwgUGhhc2VyLkdlb20uQ2lyY2xlLkNvbnRhaW5zKTtcblxuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsIChfcDogUGhhc2VyLklucHV0LlBvaW50ZXIsIF9seDogbnVtYmVyLCBfbHk6IG51bWJlciwgZXZlbnQ6IFBoYXNlci5UeXBlcy5JbnB1dC5FdmVudERhdGEpID0+IHtcbiAgICAgICAgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBhdWRpb01hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG5vZGUuaWQ7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdOb2RlSWQgPSBub2RlLmlkO1xuICAgICAgICB0aGlzLnVwZGF0ZVNlbGVjdGlvbkh1ZCgpO1xuICAgICAgICB0aGlzLnJlYnVpbGRIYW5kbGVWaXN1YWxzKCk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5oYW5kbGVMYXllci5hZGQoY29udGFpbmVyKTtcbiAgICAgIHRoaXMuaGFuZGxlVmlzdWFscy5wdXNoKHsgbm9kZUlkOiBub2RlLmlkLCBjb250YWluZXIsIGNpcmNsZSwgbGFiZWwgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTZWxlY3Rpb25IdWQoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsID0gdGhpcy51c2VyTm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gdGhpcy5zZWxlY3RlZE5vZGVJZCk7XG4gICAgY29uc3QgY2FuRGVsZXRlID0gQm9vbGVhbihzZWwgJiYgdGhpcy51c2VyTm9kZXMubGVuZ3RoID4gMik7XG4gICAgY29uc3QgaXNMb29wID0gQm9vbGVhbihzZWw/Lmxvb3BSYWRpdXMgJiYgc2VsLmxvb3BSYWRpdXMgPj0gNDApO1xuICAgIHRoaXMuaHVkLnNldFNlbGVjdGVkTm9kZUNvbnRyb2xzKGNhbkRlbGV0ZSwgaXNMb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5zZXJ0VHJhY2tQaWVjZShwaWVjZTogUGllY2VUeXBlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubW9kZSAhPT0gJ2VkaXQnKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNhdmVEYXRhLnVubG9ja2VkUGllY2VzLmluY2x1ZGVzKHBpZWNlKSkgcmV0dXJuO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdjbGljaycpO1xuXG4gICAgLy8gRmluZCB3aWRlc3QgaG9yaXpvbnRhbCBnYXAgYmV0d2VlbiBub2RlcyB0byBpbnNlcnQgbmVhdGx5XG4gICAgY29uc3QgYW5jaG9yc1ggPSBbTElGVF9UT1BfWCwgLi4udGhpcy51c2VyTm9kZXMubWFwKChuKSA9PiBuLngpLCBTVEFUSU9OX1ggLSAxMTBdO1xuICAgIGxldCBiZXN0R2FwID0gMDtcbiAgICBsZXQgbWlkWCA9IDkwMDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGFuY2hvcnNYLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgZ2FwID0gYW5jaG9yc1hbaSArIDFdIC0gYW5jaG9yc1hbaV07XG4gICAgICBpZiAoZ2FwID4gYmVzdEdhcCkge1xuICAgICAgICBiZXN0R2FwID0gZ2FwO1xuICAgICAgICBtaWRYID0gKGFuY2hvcnNYW2ldICsgYW5jaG9yc1hbaSArIDFdKSAvIDI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgbGlmdE0gPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpLmxpZnRIZWlnaHRNO1xuICAgIGNvbnN0IG1rSWQgPSAoKSA9PiBgcF8ke0RhdGUubm93KCl9XyR7TWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogOTk5OSl9YDtcblxuICAgIGlmIChwaWVjZSA9PT0gJ2hpbGwnKSB7XG4gICAgICBjb25zdCBuOiBUcmFja05vZGUgPSB7IGlkOiBta0lkKCksIHg6IG1pZFgsIHk6IG1ldGVyc1RvWShNYXRoLm1heCgxMiwgbGlmdE0gKiAwLjY1KSkgfTtcbiAgICAgIHRoaXMudXNlck5vZGVzLnB1c2gobik7XG4gICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbi5pZDtcbiAgICB9IGVsc2UgaWYgKHBpZWNlID09PSAnZGlwJykge1xuICAgICAgY29uc3QgbjogVHJhY2tOb2RlID0geyBpZDogbWtJZCgpLCB4OiBtaWRYLCB5OiBtZXRlcnNUb1koNS41KSB9O1xuICAgICAgdGhpcy51c2VyTm9kZXMucHVzaChuKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBuLmlkO1xuICAgIH0gZWxzZSBpZiAocGllY2UgPT09ICdsb29wJykge1xuICAgICAgY29uc3QgbjogVHJhY2tOb2RlID0geyBpZDogbWtJZCgpLCB4OiBtaWRYLCB5OiBtZXRlcnNUb1koNi41KSwgbG9vcFJhZGl1czogODQgfTtcbiAgICAgIHRoaXMudXNlck5vZGVzLnB1c2gobik7XG4gICAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gbi5pZDtcbiAgICB9IGVsc2UgaWYgKHBpZWNlID09PSAnZG91YmxlX2RpcCcpIHtcbiAgICAgIGNvbnN0IG4xOiBUcmFja05vZGUgPSB7IGlkOiBta0lkKCksIHg6IE1hdGgubWF4KExJRlRfVE9QX1ggKyA3MCwgbWlkWCAtIDY1KSwgeTogbWV0ZXJzVG9ZKDYpIH07XG4gICAgICBjb25zdCBuMjogVHJhY2tOb2RlID0geyBpZDogbWtJZCgpLCB4OiBtaWRYLCB5OiBtZXRlcnNUb1koTWF0aC5tYXgoMTQsIGxpZnRNICogMC41NSkpIH07XG4gICAgICBjb25zdCBuMzogVHJhY2tOb2RlID0geyBpZDogbWtJZCgpLCB4OiBNYXRoLm1pbihTVEFUSU9OX1ggLSAxNTAsIG1pZFggKyA2NSksIHk6IG1ldGVyc1RvWSg2KSB9O1xuICAgICAgdGhpcy51c2VyTm9kZXMucHVzaChuMSwgbjIsIG4zKTtcbiAgICAgIHRoaXMuc2VsZWN0ZWROb2RlSWQgPSBuMi5pZDtcbiAgICB9IGVsc2UgaWYgKHBpZWNlID09PSAnc3RlZXBfZHJvcCcpIHtcbiAgICAgIGNvbnN0IG4xOiBUcmFja05vZGUgPSB7IGlkOiBta0lkKCksIHg6IE1hdGgubWF4KExJRlRfVE9QX1ggKyA3MCwgbWlkWCAtIDU1KSwgeTogbWV0ZXJzVG9ZKE1hdGgubWF4KDE4LCBsaWZ0TSAqIDAuNzIpKSB9O1xuICAgICAgY29uc3QgbjI6IFRyYWNrTm9kZSA9IHsgaWQ6IG1rSWQoKSwgeDogTWF0aC5taW4oU1RBVElPTl9YIC0gMTUwLCBtaWRYICsgNDUpLCB5OiBtZXRlcnNUb1koNC41KSB9O1xuICAgICAgdGhpcy51c2VyTm9kZXMucHVzaChuMSwgbjIpO1xuICAgICAgdGhpcy5zZWxlY3RlZE5vZGVJZCA9IG4yLmlkO1xuICAgIH1cblxuICAgIC8vIEtlZXAgbm9kZSBjb3VudCByZWFzb25hYmxlXG4gICAgd2hpbGUgKHRoaXMudXNlck5vZGVzLmxlbmd0aCA+IDEwKSB7XG4gICAgICB0aGlzLnVzZXJOb2Rlcy5zaGlmdCgpO1xuICAgIH1cbiAgICB0aGlzLnVzZXJOb2Rlcy5zb3J0KChhLCBiKSA9PiBhLnggLSBiLngpO1xuICAgIHRoaXMuaHVkLnNldFRpcChgQWRkZWQgJHtQSUVDRV9MQUJFTFNbcGllY2VdLmxhYmVsfSEgJHtQSUVDRV9MQUJFTFNbcGllY2VdLmRlc2N9YCk7XG4gICAgdGhpcy51cGRhdGVTZWxlY3Rpb25IdWQoKTtcbiAgICB0aGlzLnJlYnVpbGRUcmFja0FuZEhhbmRsZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZGVsZXRlU2VsZWN0ZWROb2RlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGUgIT09ICdlZGl0JyB8fCAhdGhpcy5zZWxlY3RlZE5vZGVJZCB8fCB0aGlzLnVzZXJOb2Rlcy5sZW5ndGggPD0gMikgcmV0dXJuO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMudXNlck5vZGVzID0gdGhpcy51c2VyTm9kZXMuZmlsdGVyKChuKSA9PiBuLmlkICE9PSB0aGlzLnNlbGVjdGVkTm9kZUlkKTtcbiAgICB0aGlzLnNlbGVjdGVkTm9kZUlkID0gdGhpcy51c2VyTm9kZXNbMF0/LmlkID8/IG51bGw7XG4gICAgdGhpcy51cGRhdGVTZWxlY3Rpb25IdWQoKTtcbiAgICB0aGlzLnJlYnVpbGRUcmFja0FuZEhhbmRsZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRqdXN0U2VsZWN0ZWRMb29wUmFkaXVzKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tb2RlICE9PSAnZWRpdCcgfHwgIXRoaXMuc2VsZWN0ZWROb2RlSWQpIHJldHVybjtcbiAgICBjb25zdCBub2RlID0gdGhpcy51c2VyTm9kZXMuZmluZCgobikgPT4gbi5pZCA9PT0gdGhpcy5zZWxlY3RlZE5vZGVJZCk7XG4gICAgaWYgKCFub2RlIHx8ICFub2RlLmxvb3BSYWRpdXMpIHJldHVybjtcbiAgICBhdWRpb01hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICBub2RlLmxvb3BSYWRpdXMgPSBQaGFzZXIuTWF0aC5DbGFtcChub2RlLmxvb3BSYWRpdXMgKyBkZWx0YSwgNTYsIDEyOCk7XG4gICAgbm9kZS55ID0gTWF0aC5tYXgoNjUgKyBub2RlLmxvb3BSYWRpdXMgKiAyLCBub2RlLnkpO1xuICAgIHRoaXMucmVidWlsZFRyYWNrQW5kSGFuZGxlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldEN1cnJlbnRMZXZlbFRyYWNrKCk6IHZvaWQge1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCk7XG4gIH1cblxuICBwcml2YXRlIGNoYW5nZUxldmVsKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5sZXZlbEluZGV4ICsgZGVsdGEsIDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwgLSAxKSk7XG4gICAgaWYgKG5leHQgIT09IHRoaXMubGV2ZWxJbmRleCkge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmxvYWRMZXZlbChuZXh0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUb05leHRMZXZlbCgpOiB2b2lkIHtcbiAgICBhdWRpb01hbmFnZXIucGxheSgnY2xpY2snKTtcbiAgICBpZiAodGhpcy5sZXZlbEluZGV4ICsgMSA8IExFVkVMUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvYWRMZXZlbCgwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSBhdWRpb01hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMuc2F2ZURhdGEubXV0ZWQgPSBtdXRlZDtcbiAgICB0aGlzLmh1ZC5zZXRNdXRlZChtdXRlZCk7XG4gICAgc2F2ZUdhbWVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVJpZGVNb2RlKCk6IHZvaWQge1xuICAgIGF1ZGlvTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdlZGl0Jykge1xuICAgICAgdGhpcy5zdGFydFRlc3RSaWRlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmV0dXJuVG9FZGl0TW9kZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydFRlc3RSaWRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLm1vZGUgPSAncmlkaW5nJztcbiAgICB0aGlzLmZpcmV3b3Jrc0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZGlub0ZsYXNoQWxwaGEgPSAwO1xuICAgIHRoaXMuaHVkLmhpZGVNb2RhbCgpO1xuICAgIHRoaXMuY2xlYXJTdGFsbFN0YXJzKCk7XG5cbiAgICB0aGlzLnRyYWNrU2FtcGxlcyA9IGJ1aWxkVHJhY2tTYW1wbGVzKGxldmVsLmxpZnRIZWlnaHRNLCB0aGlzLnVzZXJOb2Rlcyk7XG4gICAgdGhpcy5jb2FzdGVyUGh5c2ljcy5yZXNldCh0aGlzLnRyYWNrU2FtcGxlcywgbGV2ZWwpO1xuXG4gICAgLy8gSGlkZSBlZGl0IGhhbmRsZXMgYW5kIGd1aWRlIGxpbmUgd2hpbGUgcmlkaW5nXG4gICAgdGhpcy5kcmF3RW5lcmd5R3VpZGUobGV2ZWwpO1xuICAgIHRoaXMucmVidWlsZEhhbmRsZVZpc3VhbHMoKTtcbiAgICBmb3IgKGNvbnN0IGQgb2YgdGhpcy5kaW5vQWN0b3JzKSB7XG4gICAgICBkLnpvbmVSaW5nLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgZC5jaGVlcmluZyA9IGZhbHNlO1xuICAgICAgZC5zcHJpdGUuc3RvcCgpO1xuICAgICAgZC5zcHJpdGUuc2V0VGV4dHVyZShkLmNvbmZpZy5raW5kID09PSAnYnJvbnRvJyA/ICdkaW5vX2Jyb250bycgOiAnZGlub190cmlrZScpO1xuICAgIH1cblxuICAgIHRoaXMuaHVkLnNldE1vZGUoJ3JpZGluZycsICdXYXRjaCBQRSA9IG1naCBhbmQgS0UgPSBcdTAwQkRtdlx1MDBCMiB0cmFkZSBlbmVyZ3kgaW4gcmVhbCB0aW1lIScpO1xuICAgIHRoaXMudXBkYXRlU2VsZWN0aW9uSHVkKCk7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXkoJ2xhdW5jaCcpO1xuXG4gICAgLy8gWm9vbSBpbiBzbGlnaHRseSBhbmQgZm9sbG93IHRoZSBjb2FzdGVyIHRyYWluIHNtb290aGx5XG4gICAgY29uc3QgcmlkZVpvb20gPSBNYXRoLm1heCgwLjc1LCBNYXRoLm1pbigxLjA4LCB0aGlzLnNjYWxlLndpZHRoIC8gMTE4MCkpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnpvb21UbyhyaWRlWm9vbSwgNDIwLCAnU2luZS5lYXNlT3V0Jyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc3RhcnRGb2xsb3codGhpcy50cmFpbkxlYWQsIHRydWUsIDAuMTIsIDAuMSwgLTYwLCAyMCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXR1cm5Ub0VkaXRNb2RlKCk6IHZvaWQge1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLm1vZGUgPSAnZWRpdCc7XG4gICAgdGhpcy5maXJld29ya3NBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmh1ZC5oaWRlTW9kYWwoKTtcbiAgICB0aGlzLmNsZWFyU3RhbGxTdGFycygpO1xuXG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZGlub0FjdG9ycykge1xuICAgICAgZC56b25lUmluZy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgZC5jaGVlcmluZyA9IGZhbHNlO1xuICAgICAgZC5zcHJpdGUuc3RvcCgpO1xuICAgICAgZC5zcHJpdGUuc2V0VGV4dHVyZShkLmNvbmZpZy5raW5kID09PSAnYnJvbnRvJyA/ICdkaW5vX2Jyb250bycgOiAnZGlub190cmlrZScpO1xuICAgIH1cblxuICAgIHRoaXMucmVzZXRUcmFpblRvU3RhcnQoKTtcbiAgICB0aGlzLmRyYXdFbmVyZ3lHdWlkZShsZXZlbCk7XG4gICAgdGhpcy5yZWJ1aWxkSGFuZGxlVmlzdWFscygpO1xuICAgIHRoaXMuaHVkLnNldE1vZGUoJ2VkaXQnLCBsZXZlbC50aXApO1xuICAgIHRoaXMudXBkYXRlU2VsZWN0aW9uSHVkKCk7XG5cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zdG9wRm9sbG93KCk7XG4gICAgdGhpcy5sYXlvdXRWaWV3cG9ydCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRUcmFpblRvU3RhcnQoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHRoaXMuY29hc3RlclBoeXNpY3MucmVzZXQodGhpcy50cmFja1NhbXBsZXMsIGxldmVsKTtcbiAgICB0aGlzLnVwZGF0ZVRyYWluVmlzdWFscyhmYWxzZSk7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ2VkaXQnKSB7XG4gICAgICBjb25zdCBjcmVzdFBFID0gKDEwMDAgKiA5LjgxICogbGV2ZWwubGlmdEhlaWdodE0pIC8gMTAwMDtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZUVuZXJneShcbiAgICAgICAge1xuICAgICAgICAgIGhlaWdodE06IGxldmVsLmxpZnRIZWlnaHRNLFxuICAgICAgICAgIHNwZWVkTXM6IDAsXG4gICAgICAgICAgcGVLSjogY3Jlc3RQRSxcbiAgICAgICAgICBrZUtKOiAwLFxuICAgICAgICAgIHRoZXJtYWxLSjogMCxcbiAgICAgICAgICBkaW5vQm9vc3RLSjogMCxcbiAgICAgICAgICB0b3RhbE1lY2hhbmljYWxLSjogY3Jlc3RQRSxcbiAgICAgICAgICBpbml0aWFsRW5lcmd5S0o6IGNyZXN0UEUsXG4gICAgICAgICAgbWF4QmFyS0o6IE1hdGgubWF4KGNyZXN0UEUgKiAxLjI1LCAzNTApLFxuICAgICAgICB9LFxuICAgICAgICAwXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZC51cGRhdGVFbmVyZ3kodGhpcy5jb2FzdGVyUGh5c2ljcy5nZXRFbmVyZ3lTbmFwc2hvdCgpLCAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRyYWluVmlzdWFscyh0aXBwZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBsZWFkUyA9IHRoaXMuY29hc3RlclBoeXNpY3MucztcbiAgICBjb25zdCB0YWlsUyA9IE1hdGgubWF4KDAsIGxlYWRTIC0gNTQpO1xuICAgIGNvbnN0IHBMZWFkID0gc2FtcGxlVHJhY2tBdFModGhpcy50cmFja1NhbXBsZXMsIGxlYWRTKTtcbiAgICBjb25zdCBwVGFpbCA9IHNhbXBsZVRyYWNrQXRTKHRoaXMudHJhY2tTYW1wbGVzLCB0YWlsUyk7XG5cbiAgICB0aGlzLnRyYWluTGVhZC5zZXRQb3NpdGlvbihwTGVhZC54LCBwTGVhZC55IC0gNCk7XG4gICAgdGhpcy50cmFpblRhaWwuc2V0UG9zaXRpb24ocFRhaWwueCwgcFRhaWwueSAtIDQpO1xuXG4gICAgaWYgKHRpcHBlZCkge1xuICAgICAgdGhpcy50cmFpbkxlYWQuc2V0Um90YXRpb24ocExlYWQuYW5nbGUgKyAwLjY1KTtcbiAgICAgIHRoaXMudHJhaW5UYWlsLnNldFJvdGF0aW9uKHBUYWlsLmFuZ2xlIC0gMC41Mik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHJhaW5MZWFkLnNldFJvdGF0aW9uKHBMZWFkLmFuZ2xlKTtcbiAgICAgIHRoaXMudHJhaW5UYWlsLnNldFJvdGF0aW9uKHBUYWlsLmFuZ2xlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJEaW5vQ2hlZXIoZGlubzogRGlub1BsYWNlbWVudCk6IHZvaWQge1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdkaW5vX2NoZWVyJyk7XG4gICAgdGhpcy5kaW5vRmxhc2hBbHBoYSA9IDEuNjtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA0KTtcbiAgICB0aGlzLmh1ZC5zZXRUaXAoJ1JPQVIhIEZyaWVuZGx5IERpbm8gQ2hlZXIgYm9vc3RlZCB5b3VyIEtpbmV0aWMgRW5lcmd5IChLRSA9IFx1MDBCRG12XHUwMEIyKSEnKTtcblxuICAgIGNvbnN0IGFjdG9yID0gdGhpcy5kaW5vQWN0b3JzLmZpbmQoKGEpID0+IGEuY29uZmlnLmlkID09PSBkaW5vLmlkKTtcbiAgICBpZiAoYWN0b3IpIHtcbiAgICAgIGFjdG9yLmNoZWVyaW5nID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGFuaW1LZXkgPSBkaW5vLmtpbmQgPT09ICdicm9udG8nID8gJ2Jyb250b19jaGVlcicgOiAndHJpa2VfY2hlZXInO1xuICAgICAgaWYgKHRoaXMuYW5pbXMuZXhpc3RzKGFuaW1LZXkpKSB7XG4gICAgICAgIGFjdG9yLnNwcml0ZS5wbGF5KGFuaW1LZXkpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21pYyBzcGVlY2ggYnViYmxlIGNhbGxvdXRcbiAgICAgIGNvbnN0IGJ1YmJsZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGRpbm8ueCwgR1JPVU5EX1kgLSAxNDUsICdST0FSIVxcbitTUEVFRCEnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICAgIHN0cm9rZTogJyMxNDUzMmQnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoODApO1xuICAgICAgdGhpcy53b3JsZExheWVyLmFkZChidWJibGUpO1xuICAgICAgdGhpcy51aUNhbWVyYT8uaWdub3JlKGJ1YmJsZSk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGJ1YmJsZSxcbiAgICAgICAgeTogYnViYmxlLnkgLSA1NSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiAxMzUwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGJ1YmJsZS5kZXN0cm95KCksXG4gICAgICB9KTtcblxuICAgICAgLy8gU3BhcmtsZSBidXJzdCBhcm91bmQgZGlubyAmIHRyYWluXG4gICAgICB0aGlzLnNwYXduQnVyc3QodGhpcy50cmFpbkxlYWQueCwgdGhpcy50cmFpbkxlYWQueSwgMHg0YWRlODAsIDE0LCAncGFydGljbGVfc3RhcicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU3RhbGxUaXBPdmVyKHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gJ3N0YWxsZWQnO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdzdGFsbF9wdWZmJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAwOCk7XG4gICAgdGhpcy51cGRhdGVUcmFpblZpc3VhbHModHJ1ZSk7XG5cbiAgICAvLyBIdW1vcm91cyBjYXJ0b29uIHB1ZmYgb2Ygc21va2UhXG4gICAgdGhpcy5zcGF3blNtb2tlUHVmZih0aGlzLnRyYWluTGVhZC54LCB0aGlzLnRyYWluTGVhZC55IC0gMTApO1xuICAgIHRoaXMuc3Bhd25TbW9rZVB1ZmYodGhpcy50cmFpblRhaWwueCwgdGhpcy50cmFpblRhaWwueSAtIDEwKTtcblxuICAgIC8vIFNwaW5uaW5nIGRpenp5IGNhcnRvb24gc3RhcnMgYWJvdmUgdGhlIHRpcHBlZCBjYXJcbiAgICB0aGlzLmNsZWFyU3RhbGxTdGFycygpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBzdGFyID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHRoaXMudHJhaW5MZWFkLnggKyAoaSAtIDEpICogMjYsIHRoaXMudHJhaW5MZWFkLnkgLSA0NCwgJ3BhcnRpY2xlX3N0YXInKVxuICAgICAgICAuc2V0VGludCgweGZhY2MxNSlcbiAgICAgICAgLnNldFNjYWxlKDAuNzUpXG4gICAgICAgIC5zZXREZXB0aCg4NSk7XG4gICAgICB0aGlzLndvcmxkTGF5ZXIuYWRkKHN0YXIpO1xuICAgICAgdGhpcy51aUNhbWVyYT8uaWdub3JlKHN0YXIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogc3RhcixcbiAgICAgICAgeTogc3Rhci55IC0gMTIsXG4gICAgICAgIGFuZ2xlOiAzNjAsXG4gICAgICAgIGR1cmF0aW9uOiA5MDAsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGRlbGF5OiBpICogMTYwLFxuICAgICAgfSk7XG4gICAgICB0aGlzLnN0YWxsU3RhcnMucHVzaChzdGFyKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZC5zZXRUaXAocmVhc29uKTtcbiAgICB0aGlzLmh1ZC5zaG93U3RhbGxNb2RhbChyZWFzb24sIHRoaXMuY29hc3RlclBoeXNpY3MuZ2V0RW5lcmd5U25hcHNob3QoKSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVmljdG9yeSh0aHJpbGw6IG51bWJlciwgc3RhcnM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9ICd2aWN0b3J5JztcbiAgICB0aGlzLmZpcmV3b3Jrc0FjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5maXJld29ya1RpbWVyID0gMDtcblxuICAgIGNvbnN0IGxldmVsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICBsZXQgbmV3bHlVbmxvY2tlZDogUGllY2VUeXBlIHwgdW5kZWZpbmVkO1xuICAgIGlmIChsZXZlbC51bmxvY2tQaWVjZSAmJiAhdGhpcy5zYXZlRGF0YS51bmxvY2tlZFBpZWNlcy5pbmNsdWRlcyhsZXZlbC51bmxvY2tQaWVjZSkpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRQaWVjZXMucHVzaChsZXZlbC51bmxvY2tQaWVjZSk7XG4gICAgICBuZXdseVVubG9ja2VkID0gbGV2ZWwudW5sb2NrUGllY2U7XG4gICAgICBhdWRpb01hbmFnZXIucGxheSgndW5sb2NrJyk7XG4gICAgfVxuXG4gICAgaWYgKGxldmVsLmlkID49IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCAmJiBsZXZlbC5pZCA8IExFVkVMUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbCA9IGxldmVsLmlkICsgMTtcbiAgICB9XG4gICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmVzW2xldmVsLmlkXSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFNjb3Jlc1tsZXZlbC5pZF0gPz8gMCwgdGhyaWxsKTtcbiAgICB0aGlzLnNhdmVEYXRhLmJlc3RTdGFyc1tsZXZlbC5pZF0gPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTdGFyc1tsZXZlbC5pZF0gPz8gMCwgc3RhcnMpO1xuICAgIHNhdmVHYW1lRGF0YSh0aGlzLnNhdmVEYXRhKTtcblxuICAgIHRoaXMuaHVkLnVwZGF0ZUxldmVsSW5mbyhcbiAgICAgIGxldmVsLFxuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U3RhcnNbbGV2ZWwuaWRdLFxuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmVzW2xldmVsLmlkXSxcbiAgICAgIHRoaXMuc2F2ZURhdGEudW5sb2NrZWRMZXZlbFxuICAgICk7XG4gICAgdGhpcy5odWQuc2V0VW5sb2NrZWRQaWVjZXModGhpcy5zYXZlRGF0YS51bmxvY2tlZFBpZWNlcyk7XG5cbiAgICAvLyBJbW1lZGlhdGUgY2VsZWJyYXRvcnkgZmlyZXdvcmsgYnVyc3QgYXQgdGhlIGZpbmlzaCBzdGF0aW9uIVxuICAgIHRoaXMubGF1bmNoRmlyZXdvcmsoU1RBVElPTl9YIC0gNDAsIEdST1VORF9ZIC0gMjYwKTtcbiAgICB0aGlzLmxhdW5jaEZpcmV3b3JrKFNUQVRJT05fWCArIDQ1LCBHUk9VTkRfWSAtIDMxMCk7XG5cbiAgICBjb25zdCBzbmFwID0gdGhpcy5jb2FzdGVyUGh5c2ljcy5nZXRFbmVyZ3lTbmFwc2hvdCgpO1xuICAgIHRoaXMuaHVkLnNob3dWaWN0b3J5TW9kYWwoXG4gICAgICB0aHJpbGwsXG4gICAgICBzdGFycyxcbiAgICAgIHRoaXMuY29hc3RlclBoeXNpY3MucGVha1NwZWVkTXMsXG4gICAgICBzbmFwLnRoZXJtYWxLSixcbiAgICAgIG5ld2x5VW5sb2NrZWQsXG4gICAgICB0aGlzLmxldmVsSW5kZXggKyAxIDwgTEVWRUxTLmxlbmd0aFxuICAgICk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TbW9rZVB1ZmYoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gMTIgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3QgZGlzdCA9IDE4ICsgTWF0aC5yYW5kb20oKSAqIDQ0O1xuICAgICAgY29uc3QgcCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh4LCB5LCAncGFydGljbGVfcHVmZicpXG4gICAgICAgIC5zZXRTY2FsZSgwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUpXG4gICAgICAgIC5zZXRBbHBoYSgwLjkyKVxuICAgICAgICAuc2V0RGVwdGgoODIpO1xuICAgICAgdGhpcy53b3JsZExheWVyLmFkZChwKTtcbiAgICAgIHRoaXMudWlDYW1lcmE/Lmlnbm9yZShwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmcpICogZGlzdCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZykgKiBkaXN0IC0gMjIsXG4gICAgICAgIHNjYWxlOiBwLnNjYWxlICogMS45LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDY1MCArIE1hdGgucmFuZG9tKCkgKiAzNTAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIsIHRleDogc3RyaW5nKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGQgPSA0NSArIE1hdGgucmFuZG9tKCkgKiA5NTtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCB0ZXgpLnNldFRpbnQoY29sb3IpLnNldFNjYWxlKDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40KS5zZXREZXB0aCg4NCk7XG4gICAgICB0aGlzLndvcmxkTGF5ZXIuYWRkKHApO1xuICAgICAgdGhpcy51aUNhbWVyYT8uaWdub3JlKHApO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmcpICogc3BkICsgMjUsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBhbmdsZTogMTgwLFxuICAgICAgICBkdXJhdGlvbjogNjIwICsgTWF0aC5yYW5kb20oKSAqIDM2MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHAuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXVuY2hGaXJld29yayh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5KCdmaXJld29ya3MnKTtcbiAgICBjb25zdCBwYWxldHRlID0gWzB4ZmVmMDhhLCAweGY0M2Y1ZSwgMHgzOGJkZjgsIDB4NGFkZTgwLCAweGMwODRmYywgMHhmYjkyM2NdO1xuICAgIGNvbnN0IGMxID0gcGFsZXR0ZVtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwYWxldHRlLmxlbmd0aCldO1xuICAgIGNvbnN0IGMyID0gcGFsZXR0ZVtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwYWxldHRlLmxlbmd0aCldO1xuICAgIHRoaXMuc3Bhd25CdXJzdCh4LCB5LCBjMSwgMTYsICdwYXJ0aWNsZV9zdGFyJyk7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHgsIHksIGMyLCAxMiwgJ3BhcnRpY2xlX3NwYXJrJyk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyU3RhbGxTdGFycygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zdGFsbFN0YXJzKSBzLmRlc3Ryb3koKTtcbiAgICB0aGlzLnN0YWxsU3RhcnMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBBbmltYXRlIGxpZnQtaGlsbCBjaGFpbiBjaGV2cm9uc1xuICAgIHRoaXMuY2hhaW5QaGFzZSA9ICh0aGlzLmNoYWluUGhhc2UgKyBkdCAqIDIuNCkgJSAxMDtcbiAgICBpZiAodGhpcy5tb2RlID09PSAnZWRpdCcgfHwgdGhpcy5jb2FzdGVyUGh5c2ljcy5pbkxpZnRQaGFzZSkge1xuICAgICAgdGhpcy5kcmF3Q29hc3RlclRyYWNrKCk7XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIGFtYmllbnQgdm9sY2FuaWMgc21va2UgcHVmZnMgaW4gdGhlIHZhbGxleSBiYWNrZ3JvdW5kXG4gICAgdGhpcy52b2xjYW5vVGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMudm9sY2Fub1RpbWVyID49IDEuOCkge1xuICAgICAgdGhpcy52b2xjYW5vVGltZXIgPSAwO1xuICAgICAgY29uc3QgcHVmZlggPSA1MjAgKyBNYXRoLnJhbmRvbSgpICogOTIwO1xuICAgICAgY29uc3QgcHVmZiA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShwdWZmWCwgMTc1LCAncGFydGljbGVfcHVmZicpXG4gICAgICAgIC5zZXRTY2FsZSgwLjQ1KVxuICAgICAgICAuc2V0QWxwaGEoMC4yOClcbiAgICAgICAgLnNldFNjcm9sbEZhY3RvcigwLjM1LCAwLjIpXG4gICAgICAgIC5zZXREZXB0aCgyKTtcbiAgICAgIHRoaXMud29ybGRMYXllci5hZGQocHVmZik7XG4gICAgICB0aGlzLnVpQ2FtZXJhPy5pZ25vcmUocHVmZik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwdWZmLFxuICAgICAgICB5OiA4NSxcbiAgICAgICAgeDogcHVmZlggKyAzNSxcbiAgICAgICAgc2NhbGU6IDEuMzUsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMjgwMCxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcHVmZi5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kaW5vRmxhc2hBbHBoYSA+IDApIHtcbiAgICAgIHRoaXMuZGlub0ZsYXNoQWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLmRpbm9GbGFzaEFscGhhIC0gZHQgKiAxLjEpO1xuICAgIH1cblxuICAgIC8vIFN0ZXAgY29hc3RlciBwaHlzaWNzIHdoZW4gcmlkaW5nXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3JpZGluZycpIHtcbiAgICAgIHRoaXMuY29hc3RlclBoeXNpY3Muc3RlcChkdCwge1xuICAgICAgICBvbkRpbm9Cb29zdDogKGRpbm8pID0+IHRoaXMudHJpZ2dlckRpbm9DaGVlcihkaW5vKSxcbiAgICAgICAgb25Mb29wQXBleDogKCkgPT4gYXVkaW9NYW5hZ2VyLnBsYXkoJ2xvb3Bfd2hvb3NoJyksXG4gICAgICAgIG9uU3RhbGxTdGFydDogKHJlYXNvbikgPT4ge1xuICAgICAgICAgIHRoaXMuaHVkLnNldFRpcCgnVWgtb2ghIExvc2luZyBLaW5ldGljIEVuZXJneSBcdTIwMTQgcm9sbGluZyBiYWNrd2FyZCEnKTtcbiAgICAgICAgICB0aGlzLmNvYXN0ZXJQaHlzaWNzLnN0YWxsUmVhc29uID0gcmVhc29uO1xuICAgICAgICB9LFxuICAgICAgICBvblN0YWxsVGlwT3ZlcjogKHJlYXNvbikgPT4gdGhpcy5oYW5kbGVTdGFsbFRpcE92ZXIocmVhc29uKSxcbiAgICAgICAgb25GaW5pc2g6ICh0aHJpbGwsIHN0YXJzKSA9PiB0aGlzLmhhbmRsZVZpY3RvcnkodGhyaWxsLCBzdGFycyksXG4gICAgICB9KTtcblxuICAgICAgdGhpcy51cGRhdGVUcmFpblZpc3VhbHModGhpcy5jb2FzdGVyUGh5c2ljcy50aXBwZWRPdmVyKTtcbiAgICAgIHRoaXMuaHVkLnVwZGF0ZUVuZXJneSh0aGlzLmNvYXN0ZXJQaHlzaWNzLmdldEVuZXJneVNuYXBzaG90KCksIHRoaXMuZGlub0ZsYXNoQWxwaGEpO1xuICAgIH1cblxuICAgIC8vIE9uZ29pbmcgY2VsZWJyYXRvcnkgZmlyZXdvcmtzIG9uIHZpY3RvcnlcbiAgICBpZiAodGhpcy5maXJld29ya3NBY3RpdmUpIHtcbiAgICAgIHRoaXMuZmlyZXdvcmtUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLmZpcmV3b3JrVGltZXIgPj0gMC43NSkge1xuICAgICAgICB0aGlzLmZpcmV3b3JrVGltZXIgPSAwO1xuICAgICAgICB0aGlzLmxhdW5jaEZpcmV3b3JrKFNUQVRJT05fWCAtIDE0MCArIE1hdGgucmFuZG9tKCkgKiAyNjAsIEdST1VORF9ZIC0gMjIwIC0gTWF0aC5yYW5kb20oKSAqIDE2MCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Vmlld3BvcnQod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnVpQ2FtZXJhPy5zZXRTaXplKHdpZHRoLCBoZWlnaHQpO1xuICAgIHRoaXMuaHVkLmxheW91dCh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIGlmICh0aGlzLm1vZGUgPT09ICdlZGl0JyB8fCB0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zdG9wRm9sbG93KCk7XG4gICAgICAvLyBGcmFtZSB0aGUgZnVsbCBjb2FzdGVyIHNwYW4gWzYwIC4uIDE4MDBdIGNsZWFubHkgYmV0d2VlbiB0b3AgSFVEIGFuZCBib3R0b20gZG9ja1xuICAgICAgY29uc3Qgem9vbVggPSB3aWR0aCAvIChXT1JMRF9XSURUSCAtIDQwKTtcbiAgICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0IC0gMTI1KTtcbiAgICAgIGNvbnN0IHpvb21ZID0gYXZhaWxIIC8gNjQwO1xuICAgICAgY29uc3QgZml0Wm9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHpvb21YLCB6b29tWSksIDAuMzgsIDEuMCk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRab29tKGZpdFpvb20pO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uY2VudGVyT24oV09STERfV0lEVEggLyAyLCBHUk9VTkRfWSAtIDIyNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmNvYXN0ZXJQaHlzaWNzLmdldEVuZXJneVNuYXBzaG90KCk7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHRoaXMuc2NyZWVuU3RhdGU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubW9kZSA9IHRoaXMubW9kZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5sZXZlbCA9IGxldmVsLmlkO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmVzW2xldmVsLmlkXSA/PyAwO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLnBlS0ogPSBNYXRoLnJvdW5kKHNuYXAucGVLSik7XG4gICAgd2luZG93LmdhbWUuc3RhdGUua2VLSiA9IE1hdGgucm91bmQoc25hcC5rZUtKKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS50aGVybWFsS0ogPSBNYXRoLnJvdW5kKHNuYXAudGhlcm1hbEtKKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zcGVlZE1zID0gTnVtYmVyKHNuYXAuc3BlZWRNcy50b0ZpeGVkKDIpKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5oZWlnaHRNID0gTnVtYmVyKHNuYXAuaGVpZ2h0TS50b0ZpeGVkKDIpKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zdGFsbGVkUmVhc29uID0gdGhpcy5jb2FzdGVyUGh5c2ljcy5zdGFsbFJlYXNvbjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS51bmxvY2tlZFBpZWNlcyA9IFsuLi50aGlzLnNhdmVEYXRhLnVubG9ja2VkUGllY2VzXTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGF5ZXIgPSB7XG4gICAgICB4OiBNYXRoLnJvdW5kKHRoaXMudHJhaW5MZWFkPy54ID8/IDApLFxuICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnRyYWluTGVhZD8ueSA/PyAwKSxcbiAgICAgIHZ4OiBOdW1iZXIoc25hcC5zcGVlZE1zLnRvRml4ZWQoMikpLFxuICAgICAgdnk6IDAsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlblN0YXRlLFxuICAgICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgICAgIGxldmVsOiB0aGlzLmdldEN1cnJlbnRMZXZlbCgpLmlkLFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHBlS0o6IDAsXG4gICAgICAgIGtlS0o6IDAsXG4gICAgICAgIHRoZXJtYWxLSjogMCxcbiAgICAgICAgc3BlZWRNczogMCxcbiAgICAgICAgaGVpZ2h0TTogMCxcbiAgICAgICAgc3RhbGxlZFJlYXNvbjogJycsXG4gICAgICAgIHVubG9ja2VkUGllY2VzOiBbLi4udGhpcy5zYXZlRGF0YS51bmxvY2tlZFBpZWNlc10sXG4gICAgICAgIHBsYXllcjogeyB4OiAwLCB5OiAwLCB2eDogMCwgdnk6IDAgfSxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuaXNQYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRSaWRlOiAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnKSB0aGlzLnN0YXJ0RnJvbVRpdGxlKCk7XG4gICAgICAgIHRoaXMuc3RhcnRUZXN0UmlkZSgpO1xuICAgICAgfSxcbiAgICAgIHJlc2V0VHJhY2s6ICgpID0+IHRoaXMucmVzZXRDdXJyZW50TGV2ZWxUcmFjaygpLFxuICAgICAgc2VsZWN0TGV2ZWw6IChpZDogbnVtYmVyKSA9PiB0aGlzLmxvYWRMZXZlbChpZCAtIDEpLFxuICAgIH07XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IExldmVsQ29uZmlnLCBQaWVjZVR5cGUgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdPUkxEX1dJRFRIID0gMTg2MDtcbmV4cG9ydCBjb25zdCBHUk9VTkRfWSA9IDYxMDtcbmV4cG9ydCBjb25zdCBQWF9QRVJfTUVURVIgPSAxMDtcbmV4cG9ydCBjb25zdCBMSUZUX1NUQVJUX1ggPSA5NTtcbmV4cG9ydCBjb25zdCBMSUZUX1RPUF9YID0gMjcwO1xuZXhwb3J0IGNvbnN0IFNUQVRJT05fWCA9IDE2NzA7XG5leHBvcnQgY29uc3QgU1RBVElPTl9IRUlHSFRfTSA9IDQuNTtcblxuZXhwb3J0IGNvbnN0IFBJRUNFX0xBQkVMUzogUmVjb3JkPFBpZWNlVHlwZSwgeyBsYWJlbDogc3RyaW5nOyBzaG9ydDogc3RyaW5nOyBkZXNjOiBzdHJpbmc7IGNvbG9yOiBudW1iZXIgfT4gPSB7XG4gIGhpbGw6IHtcbiAgICBsYWJlbDogJ0NhbWVsIEhpbGwnLFxuICAgIHNob3J0OiAnSGlsbCcsXG4gICAgZGVzYzogJ1Ntb290aCBoaWxsOiBjb252ZXJ0cyBLRSBiYWNrIGludG8gUEUnLFxuICAgIGNvbG9yOiAweDNiODJmNixcbiAgfSxcbiAgZGlwOiB7XG4gICAgbGFiZWw6ICdTcGVlZCBEaXAnLFxuICAgIHNob3J0OiAnRGlwJyxcbiAgICBkZXNjOiAnRGVlcCB0cm91Z2g6IGNvbnZlcnRzIFBFIGludG8gaGlnaCBLRScsXG4gICAgY29sb3I6IDB4ZjU5ZTBiLFxuICB9LFxuICBsb29wOiB7XG4gICAgbGFiZWw6ICdWZXJ0aWNhbCBMb29wJyxcbiAgICBzaG9ydDogJ0xvb3AnLFxuICAgIGRlc2M6ICczNjBcdTAwQjAgbG9vcCEgTmVlZHMgaGlnaCBLRSB0byBzdGF5IG9uIHRyYWNrJyxcbiAgICBjb2xvcjogMHhlZjQ0NDQsXG4gIH0sXG4gIGRvdWJsZV9kaXA6IHtcbiAgICBsYWJlbDogJ0RvdWJsZSBEaXAnLFxuICAgIHNob3J0OiAnMlx1MDBENyBEaXAnLFxuICAgIGRlc2M6ICdUd2luIGFpcnRpbWUgaHVtcHMgZm9yIGh1Z2UgdGhyaWxsIHBvaW50cycsXG4gICAgY29sb3I6IDB4OGI1Y2Y2LFxuICB9LFxuICBzdGVlcF9kcm9wOiB7XG4gICAgbGFiZWw6ICdTdGVlcCBEcm9wJyxcbiAgICBzaG9ydDogJ0Ryb3AnLFxuICAgIGRlc2M6ICdQbHVuZ2luZyBkcm9wIGZvciBtYXhpbXVtIGtpbmV0aWMgc3VyZ2UnLFxuICAgIGNvbG9yOiAweDEwYjk4MSxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnMS4gVmFsbGV5IFdhcm0tVXAnLFxuICAgIHN1YnRpdGxlOiAnVHJhZGUgUEUgPSBtZ2ggaW50byBLRSA9IFx1MDBCRG12XHUwMEIyJyxcbiAgICB0aXA6ICdEcmFnIGdsb3dpbmcgaGFuZGxlcyEgS2VlcCBoaWxscyBiZWxvdyB0aGUgZ29sZGVuIGVuZXJneSBsaW5lIHNvIHRoZSB0cmFpbiByZWFjaGVzIHRoZSBzdGF0aW9uLicsXG4gICAgbGlmdEhlaWdodE06IDMyLFxuICAgIGZyaWN0aW9uOiAwLjAxMixcbiAgICBpbml0aWFsTm9kZXM6IFtcbiAgICAgIHsgeDogNTYwLCB5T2Zmc2V0TTogNyB9LFxuICAgICAgeyB4OiA5MjAsIHlPZmZzZXRNOiAyMiB9LFxuICAgICAgeyB4OiAxMjkwLCB5T2Zmc2V0TTogOSB9LFxuICAgIF0sXG4gICAgZGlub3M6IFtcbiAgICAgIHsgaWQ6ICdkMScsIGtpbmQ6ICdicm9udG8nLCB4OiA3NDAsIGJvb3N0U3BlZWQ6IDUuNSwgcmFkaXVzOiAxMzUgfSxcbiAgICBdLFxuICAgIHVubG9ja1BpZWNlOiAnbG9vcCcsXG4gICAgdGFyZ2V0VGhyaWxsOiA0NTAsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnMi4gRGlubyBCb29zdCBSaWRnZScsXG4gICAgc3VidGl0bGU6ICdVc2UgRGlubyBDaGVlciBTcGVlZCBCb29zdHMhJyxcbiAgICB0aXA6ICdEaXAgbG93IG5lYXIgdGhlIGZyaWVuZGx5IGRpbm9zYXVycyEgVGhlaXIgcm9hciBjaGVlciBhZGRzIEtpbmV0aWMgRW5lcmd5IHRvIGNsZWFyIHRhbGxlciBoaWxscy4nLFxuICAgIGxpZnRIZWlnaHRNOiAzMCxcbiAgICBmcmljdGlvbjogMC4wMTQsXG4gICAgaW5pdGlhbE5vZGVzOiBbXG4gICAgICB7IHg6IDUyMCwgeU9mZnNldE06IDYgfSxcbiAgICAgIHsgeDogODQwLCB5T2Zmc2V0TTogMjggfSxcbiAgICAgIHsgeDogMTE2MCwgeU9mZnNldE06IDggfSxcbiAgICAgIHsgeDogMTQxMCwgeU9mZnNldE06IDE4IH0sXG4gICAgXSxcbiAgICBkaW5vczogW1xuICAgICAgeyBpZDogJ2QxJywga2luZDogJ3RyaWtlJywgeDogNTMwLCBib29zdFNwZWVkOiA3LjUsIHJhZGl1czogMTQ1IH0sXG4gICAgICB7IGlkOiAnZDInLCBraW5kOiAnYnJvbnRvJywgeDogMTE3MCwgYm9vc3RTcGVlZDogNi41LCByYWRpdXM6IDE0NSB9LFxuICAgIF0sXG4gICAgdW5sb2NrUGllY2U6ICdkb3VibGVfZGlwJyxcbiAgICB0YXJnZXRUaHJpbGw6IDY1MCxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICczLiBMb29wLXRoZS1Mb29wIScsXG4gICAgc3VidGl0bGU6ICdNYXN0ZXIgQ2VudHJpcGV0YWwgS2luZXRpYyBFbmVyZ3knLFxuICAgIHRpcDogJ1BsYWNlIGEgVmVydGljYWwgTG9vcCBpbiBhIGxvdyB2YWxsZXkgd2hlcmUgS0UgPSBcdTAwQkRtdlx1MDBCMiBpcyBoaWdoZXN0IHNvIHRoZSB0cmFpbiBuZXZlciBzdGFsbHMgdXBzaWRlLWRvd24hJyxcbiAgICBsaWZ0SGVpZ2h0TTogMzgsXG4gICAgZnJpY3Rpb246IDAuMDEzLFxuICAgIGluaXRpYWxOb2RlczogW1xuICAgICAgeyB4OiA1NDAsIHlPZmZzZXRNOiA2IH0sXG4gICAgICB7IHg6IDg2MCwgeU9mZnNldE06IDcsIGxvb3BSYWRpdXM6IDg2IH0sXG4gICAgICB7IHg6IDEyMzAsIHlPZmZzZXRNOiAxOSB9LFxuICAgICAgeyB4OiAxNDUwLCB5T2Zmc2V0TTogOCB9LFxuICAgIF0sXG4gICAgZGlub3M6IFtcbiAgICAgIHsgaWQ6ICdkMScsIGtpbmQ6ICdicm9udG8nLCB4OiA1NTAsIGJvb3N0U3BlZWQ6IDYuMCwgcmFkaXVzOiAxNDAgfSxcbiAgICBdLFxuICAgIHVubG9ja1BpZWNlOiAnc3RlZXBfZHJvcCcsXG4gICAgcmVxdWlyZUxvb3A6IHRydWUsXG4gICAgdGFyZ2V0VGhyaWxsOiA5NTAsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnNC4gVm9sY2FuaWMgUGx1bmdlJyxcbiAgICBzdWJ0aXRsZTogJ0hpZ2ggUEUgRHJvcCAmIEZyaWN0aW9uIEJhbGFuY2UnLFxuICAgIHRpcDogJ0xvbmdlciB0cmFja3MgbG9zZSBtb3JlIGVuZXJneSB0byB0aGVybWFsIGZyaWN0aW9uLiBEcm9wIHN0ZWVwbHkgaW50byB0aGUgbG9vcCBhbmQgY2F0Y2ggdGhlIFRyaWNlcmF0b3BzIGNoZWVyIScsXG4gICAgbGlmdEhlaWdodE06IDQyLFxuICAgIGZyaWN0aW9uOiAwLjAxNixcbiAgICBpbml0aWFsTm9kZXM6IFtcbiAgICAgIHsgeDogNDkwLCB5T2Zmc2V0TTogNiB9LFxuICAgICAgeyB4OiA3ODAsIHlPZmZzZXRNOiA2LCBsb29wUmFkaXVzOiA5NiB9LFxuICAgICAgeyB4OiAxMTAwLCB5T2Zmc2V0TTogMjQgfSxcbiAgICAgIHsgeDogMTM2MCwgeU9mZnNldE06IDYgfSxcbiAgICBdLFxuICAgIGRpbm9zOiBbXG4gICAgICB7IGlkOiAnZDEnLCBraW5kOiAndHJpa2UnLCB4OiAxMDgwLCBib29zdFNwZWVkOiA2LjUsIHJhZGl1czogMTQ1IH0sXG4gICAgICB7IGlkOiAnZDInLCBraW5kOiAnYnJvbnRvJywgeDogMTM3MCwgYm9vc3RTcGVlZDogNi4wLCByYWRpdXM6IDE0MCB9LFxuICAgIF0sXG4gICAgcmVxdWlyZUxvb3A6IHRydWUsXG4gICAgdGFyZ2V0VGhyaWxsOiAxMjAwLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgbmFtZTogJzUuIEdyYW5kIERpbm8gQ29hc3RlcicsXG4gICAgc3VidGl0bGU6ICdVbHRpbWF0ZSBFbmVyZ3kgQXJjaGl0ZWN0IENoYWxsZW5nZScsXG4gICAgdGlwOiAnU2N1bHB0IHlvdXIgZHJlYW0gbWVnYS1jb2FzdGVyISBDb21iaW5lIGRyb3BzLCBsb29wcywgYW5kIGRpbm8gY2hlZXJzIGZvciBhIHJlY29yZCBUaHJpbGwgU2NvcmUhJyxcbiAgICBsaWZ0SGVpZ2h0TTogNDYsXG4gICAgZnJpY3Rpb246IDAuMDE1LFxuICAgIGluaXRpYWxOb2RlczogW1xuICAgICAgeyB4OiA0NzAsIHlPZmZzZXRNOiA2IH0sXG4gICAgICB7IHg6IDc0MCwgeU9mZnNldE06IDYsIGxvb3BSYWRpdXM6IDk4IH0sXG4gICAgICB7IHg6IDEwNDAsIHlPZmZzZXRNOiAyMyB9LFxuICAgICAgeyB4OiAxMjcwLCB5T2Zmc2V0TTogNiwgbG9vcFJhZGl1czogNzggfSxcbiAgICAgIHsgeDogMTQ5MCwgeU9mZnNldE06IDEzIH0sXG4gICAgXSxcbiAgICBkaW5vczogW1xuICAgICAgeyBpZDogJ2QxJywga2luZDogJ2Jyb250bycsIHg6IDQ5MCwgYm9vc3RTcGVlZDogNi41LCByYWRpdXM6IDE0NSB9LFxuICAgICAgeyBpZDogJ2QyJywga2luZDogJ3RyaWtlJywgeDogMTA1MCwgYm9vc3RTcGVlZDogNy41LCByYWRpdXM6IDE0NSB9LFxuICAgIF0sXG4gICAgcmVxdWlyZUxvb3A6IHRydWUsXG4gICAgdGFyZ2V0VGhyaWxsOiAxNjAwLFxuICB9LFxuXTtcbiIsICJpbXBvcnQgeyBHUk9VTkRfWSwgTElGVF9TVEFSVF9YLCBMSUZUX1RPUF9YLCBQWF9QRVJfTUVURVIsIFNUQVRJT05fSEVJR0hUX00sIFNUQVRJT05fWCB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7IERpbm9QbGFjZW1lbnQsIEVuZXJneVNuYXBzaG90LCBMZXZlbENvbmZpZywgVHJhY2tOb2RlLCBUcmFja1NhbXBsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JBVklUWSA9IDkuODE7IC8vIG0vc14yXG5leHBvcnQgY29uc3QgVFJBSU5fTUFTUyA9IDEwMDA7IC8vIGtnIChtYWtlcyBQRS9LRSBpbiBrSiBpbnR1aXRpdmU6IDFtIGhlaWdodCA9IDkuODEga0opXG5leHBvcnQgY29uc3QgQUlSX0RSQUdfQ09FRkYgPSAwLjAwMDQyOyAvLyBzdWJ0bGUgcXVhZHJhdGljIGFpciBkcmFnXG5cbmV4cG9ydCBmdW5jdGlvbiB5VG9NZXRlcnMoeTogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGgubWF4KDAsIChHUk9VTkRfWSAtIHkpIC8gUFhfUEVSX01FVEVSKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIG1ldGVyc1RvWShtOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gR1JPVU5EX1kgLSBtICogUFhfUEVSX01FVEVSO1xufVxuXG4vKipcbiAqIEV2YWx1YXRlcyBhIGNlbnRyaXBldGFsIENhdG11bGwtUm9tIHNwbGluZSBhdCB0IGluIFswLCAxXSBiZXR3ZWVuIHAxIGFuZCBwMi5cbiAqL1xuZnVuY3Rpb24gY2F0bXVsbFJvbShcbiAgcDA6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSxcbiAgcDE6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSxcbiAgcDI6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSxcbiAgcDM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSxcbiAgdDogbnVtYmVyXG4pOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICBjb25zdCB0MiA9IHQgKiB0O1xuICBjb25zdCB0MyA9IHQyICogdDtcbiAgY29uc3QgeCA9XG4gICAgMC41ICpcbiAgICAoMiAqIHAxLnggK1xuICAgICAgKC1wMC54ICsgcDIueCkgKiB0ICtcbiAgICAgICgyICogcDAueCAtIDUgKiBwMS54ICsgNCAqIHAyLnggLSBwMy54KSAqIHQyICtcbiAgICAgICgtcDAueCArIDMgKiBwMS54IC0gMyAqIHAyLnggKyBwMy54KSAqIHQzKTtcbiAgY29uc3QgeSA9XG4gICAgMC41ICpcbiAgICAoMiAqIHAxLnkgK1xuICAgICAgKC1wMC55ICsgcDIueSkgKiB0ICtcbiAgICAgICgyICogcDAueSAtIDUgKiBwMS55ICsgNCAqIHAyLnkgLSBwMy55KSAqIHQyICtcbiAgICAgICgtcDAueSArIDMgKiBwMS55IC0gMyAqIHAyLnkgKyBwMy55KSAqIHQzKTtcbiAgcmV0dXJuIHsgeCwgeSB9O1xufVxuXG4vKipcbiAqIEJ1aWxkcyB0aGUgY29tcGxldGUgb3JkZXJlZCBUcmFja05vZGUgbGlzdCAoTGlmdCBzdGFydCAtPiBMaWZ0IGNyZXN0IC0+IHVzZXIgbm9kZXMgLT4gU3RhdGlvbiBlbnRyeSAtPiBTdGF0aW9uIGVuZClcbiAqIGFuZCBnZW5lcmF0ZXMgYSBzbW9vdGggYXJjLWxlbmd0aC1wYXJhbWV0ZXJpemVkIGFycmF5IG9mIFRyYWNrU2FtcGxlcyBpbmNsdWRpbmcgdmVydGljYWwgbG9vcHMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBidWlsZFRyYWNrU2FtcGxlcyhsaWZ0SGVpZ2h0TTogbnVtYmVyLCB1c2VyTm9kZXM6IFRyYWNrTm9kZVtdKTogVHJhY2tTYW1wbGVbXSB7XG4gIGNvbnN0IHNvcnRlZFVzZXIgPSBbLi4udXNlck5vZGVzXS5zb3J0KChhLCBiKSA9PiBhLnggLSBiLngpO1xuICBjb25zdCBsaWZ0U3RhcnQgPSB7IHg6IExJRlRfU1RBUlRfWCwgeTogbWV0ZXJzVG9ZKDQuNSksIGxvb3BSYWRpdXM6IDAgfTtcbiAgY29uc3QgbGlmdENyZXN0ID0geyB4OiBMSUZUX1RPUF9YLCB5OiBtZXRlcnNUb1kobGlmdEhlaWdodE0pLCBsb29wUmFkaXVzOiAwIH07XG4gIGNvbnN0IHN0YXRpb25FbnRyeSA9IHsgeDogU1RBVElPTl9YIC0gOTUsIHk6IG1ldGVyc1RvWShTVEFUSU9OX0hFSUdIVF9NKSwgbG9vcFJhZGl1czogMCB9O1xuICBjb25zdCBzdGF0aW9uRW5kID0geyB4OiBTVEFUSU9OX1ggKyA2NSwgeTogbWV0ZXJzVG9ZKFNUQVRJT05fSEVJR0hUX00pLCBsb29wUmFkaXVzOiAwIH07XG5cbiAgY29uc3QgYW5jaG9yczogQXJyYXk8eyB4OiBudW1iZXI7IHk6IG51bWJlcjsgbG9vcFJhZGl1czogbnVtYmVyIH0+ID0gW1xuICAgIGxpZnRTdGFydCxcbiAgICBsaWZ0Q3Jlc3QsXG4gICAgLi4uc29ydGVkVXNlci5tYXAoKG4pID0+ICh7IHg6IG4ueCwgeTogbi55LCBsb29wUmFkaXVzOiBuLmxvb3BSYWRpdXMgPz8gMCB9KSksXG4gICAgc3RhdGlvbkVudHJ5LFxuICAgIHN0YXRpb25FbmQsXG4gIF07XG5cbiAgY29uc3QgcmF3UG9pbnRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBpc0xvb3A6IGJvb2xlYW47IGxvb3BSYWRpdXM6IG51bWJlcjsgbG9vcFBoYXNlOiBudW1iZXIgfT4gPSBbXTtcblxuICAvLyAxLiBMaW5lYXIgbGlmdCBoaWxsIGNsaW1iIGZyb20gbGlmdFN0YXJ0IHRvIGxpZnRDcmVzdCAoc28gY2hhaW4gbGlmdCBpcyBzdHJhaWdodCAmIHJlYWxpc3RpYylcbiAgY29uc3QgbGlmdFN0ZXBzID0gMjI7XG4gIGZvciAobGV0IGkgPSAwOyBpIDw9IGxpZnRTdGVwczsgaSsrKSB7XG4gICAgY29uc3QgdCA9IGkgLyBsaWZ0U3RlcHM7XG4gICAgcmF3UG9pbnRzLnB1c2goe1xuICAgICAgeDogbGlmdFN0YXJ0LnggKyAobGlmdENyZXN0LnggLSBsaWZ0U3RhcnQueCkgKiB0LFxuICAgICAgeTogbGlmdFN0YXJ0LnkgKyAobGlmdENyZXN0LnkgLSBsaWZ0U3RhcnQueSkgKiB0LFxuICAgICAgaXNMb29wOiBmYWxzZSxcbiAgICAgIGxvb3BSYWRpdXM6IDAsXG4gICAgICBsb29wUGhhc2U6IDAsXG4gICAgfSk7XG4gIH1cblxuICAvLyAyLiBTcGxpbmUgZnJvbSBsaWZ0Q3Jlc3QgKGluZGV4IDEpIHRocm91Z2ggdXNlciBub2RlcyB0byBzdGF0aW9uRW50cnkgKGluZGV4IGFuY2hvcnMubGVuZ3RoIC0gMilcbiAgY29uc3Qgc3BsaW5lTm9kZXMgPSBhbmNob3JzLnNsaWNlKDEsIGFuY2hvcnMubGVuZ3RoIC0gMSk7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgc3BsaW5lTm9kZXMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgY29uc3QgcDAgPSBzcGxpbmVOb2Rlc1tNYXRoLm1heCgwLCBpIC0gMSldO1xuICAgIGNvbnN0IHAxID0gc3BsaW5lTm9kZXNbaV07XG4gICAgY29uc3QgcDIgPSBzcGxpbmVOb2Rlc1tpICsgMV07XG4gICAgY29uc3QgcDMgPSBzcGxpbmVOb2Rlc1tNYXRoLm1pbihzcGxpbmVOb2Rlcy5sZW5ndGggLSAxLCBpICsgMildO1xuXG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QocDIueCAtIHAxLngsIHAyLnkgLSBwMS55KTtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbig1NiwgTWF0aC5yb3VuZChkaXN0IC8gNykpKTtcblxuICAgIGZvciAobGV0IHMgPSAxOyBzIDw9IHN0ZXBzOyBzKyspIHtcbiAgICAgIGNvbnN0IHQgPSBzIC8gc3RlcHM7XG4gICAgICBjb25zdCBwdCA9IGNhdG11bGxSb20ocDAsIHAxLCBwMiwgcDMsIHQpO1xuICAgICAgLy8gQ2xhbXAgc2xpZ2h0bHkgYWJvdmUgZ3JvdW5kIHNvIHRyYWNrIG5ldmVyIGJ1cmllcyB1bmRlcmdyb3VuZFxuICAgICAgY29uc3QgY2xhbXBlZFkgPSBNYXRoLm1pbihHUk9VTkRfWSAtIDIyLCBNYXRoLm1heCg1NSwgcHQueSkpO1xuICAgICAgcmF3UG9pbnRzLnB1c2goe1xuICAgICAgICB4OiBwdC54LFxuICAgICAgICB5OiBjbGFtcGVkWSxcbiAgICAgICAgaXNMb29wOiBmYWxzZSxcbiAgICAgICAgbG9vcFJhZGl1czogMCxcbiAgICAgICAgbG9vcFBoYXNlOiAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSWYgcDIgaGFzIGEgdmVydGljYWwgbG9vcCwgaW5zZXJ0IGEgc21vb3RoIDM2MC1kZWdyZWUgY2xvdGhvaWQtc3R5bGUgY2lyY2xlIHJpZ2h0IGF0IHAyXG4gICAgaWYgKHAyLmxvb3BSYWRpdXMgJiYgcDIubG9vcFJhZGl1cyA+PSA0MCkge1xuICAgICAgY29uc3QgUiA9IHAyLmxvb3BSYWRpdXM7XG4gICAgICBjb25zdCBjeCA9IHAyLng7XG4gICAgICBjb25zdCBjeSA9IE1hdGgubWF4KDU1ICsgUiwgTWF0aC5taW4oR1JPVU5EX1kgLSAyNCwgcDIueSkgLSBSKTtcbiAgICAgIGNvbnN0IGxvb3BTdGVwcyA9IDY0O1xuICAgICAgZm9yIChsZXQgayA9IDE7IGsgPD0gbG9vcFN0ZXBzOyBrKyspIHtcbiAgICAgICAgY29uc3QgcGhhc2UgPSAoayAvIGxvb3BTdGVwcykgKiBNYXRoLlBJICogMjtcbiAgICAgICAgLy8gU3RhcnQgYXQgYm90dG9tIChhbmdsZSA9IFBJLzIgaW4gc2NyZWVuIGNvb3JkcyksIGdvIGNvdW50ZXItY2xvY2t3aXNlIChyaWdodCAtPiB1cCAtPiBsZWZ0IC0+IGJvdHRvbSlcbiAgICAgICAgLy8gU2xpZ2h0IGhvcml6b250YWwgb2Zmc2V0IChjbG90aG9pZC1saWtlIGVudHJ5L2V4aXQpIHNvIHRoZSBsb29wIHZpc3VhbGx5IHJlYWRzIGNsZWFubHlcbiAgICAgICAgY29uc3QgdGhldGEgPSBNYXRoLlBJIC8gMiAtIHBoYXNlO1xuICAgICAgICBjb25zdCBseCA9IGN4ICsgTWF0aC5jb3ModGhldGEpICogUiArIE1hdGguc2luKHBoYXNlKSAqIDQ7XG4gICAgICAgIGNvbnN0IGx5ID0gY3kgKyBNYXRoLnNpbih0aGV0YSkgKiBSO1xuICAgICAgICByYXdQb2ludHMucHVzaCh7XG4gICAgICAgICAgeDogbHgsXG4gICAgICAgICAgeTogTWF0aC5tYXgoNDgsIE1hdGgubWluKEdST1VORF9ZIC0gMjAsIGx5KSksXG4gICAgICAgICAgaXNMb29wOiB0cnVlLFxuICAgICAgICAgIGxvb3BSYWRpdXM6IFIsXG4gICAgICAgICAgbG9vcFBoYXNlOiBwaGFzZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLy8gMy4gRmxhdCBzdGF0aW9uIGJyYWtlIHJ1blxuICBjb25zdCBzdGF0aW9uU3RlcHMgPSAxNjtcbiAgZm9yIChsZXQgaSA9IDE7IGkgPD0gc3RhdGlvblN0ZXBzOyBpKyspIHtcbiAgICBjb25zdCB0ID0gaSAvIHN0YXRpb25TdGVwcztcbiAgICByYXdQb2ludHMucHVzaCh7XG4gICAgICB4OiBzdGF0aW9uRW50cnkueCArIChzdGF0aW9uRW5kLnggLSBzdGF0aW9uRW50cnkueCkgKiB0LFxuICAgICAgeTogc3RhdGlvbkVudHJ5LnksXG4gICAgICBpc0xvb3A6IGZhbHNlLFxuICAgICAgbG9vcFJhZGl1czogMCxcbiAgICAgIGxvb3BQaGFzZTogMCxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIENvbXB1dGUgY3VtdWxhdGl2ZSBhcmMgbGVuZ3RoIGFuZCBzbW9vdGggdW5pdCB0YW5nZW50c1xuICBjb25zdCBzYW1wbGVzOiBUcmFja1NhbXBsZVtdID0gW107XG4gIGxldCBjdW1TID0gMDtcblxuICBmb3IgKGxldCBpID0gMDsgaSA8IHJhd1BvaW50cy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IHAgPSByYXdQb2ludHNbaV07XG4gICAgaWYgKGkgPiAwKSB7XG4gICAgICBjb25zdCBwcmV2ID0gcmF3UG9pbnRzW2kgLSAxXTtcbiAgICAgIGNvbnN0IHNlZyA9IE1hdGguaHlwb3QocC54IC0gcHJldi54LCBwLnkgLSBwcmV2LnkpO1xuICAgICAgaWYgKHNlZyA8IDAuMDUpIGNvbnRpbnVlO1xuICAgICAgY3VtUyArPSBzZWc7XG4gICAgfVxuICAgIHNhbXBsZXMucHVzaCh7XG4gICAgICB4OiBwLngsXG4gICAgICB5OiBwLnksXG4gICAgICBzOiBjdW1TLFxuICAgICAgZHg6IDEsXG4gICAgICBkeTogMCxcbiAgICAgIGFuZ2xlOiAwLFxuICAgICAgaXNMb29wOiBwLmlzTG9vcCxcbiAgICAgIGxvb3BSYWRpdXM6IHAubG9vcFJhZGl1cyxcbiAgICAgIGxvb3BQaGFzZTogcC5sb29wUGhhc2UsXG4gICAgfSk7XG4gIH1cblxuICBmb3IgKGxldCBpID0gMDsgaSA8IHNhbXBsZXMubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBwcmV2ID0gc2FtcGxlc1tNYXRoLm1heCgwLCBpIC0gMSldO1xuICAgIGNvbnN0IG5leHQgPSBzYW1wbGVzW01hdGgubWluKHNhbXBsZXMubGVuZ3RoIC0gMSwgaSArIDEpXTtcbiAgICBjb25zdCB2eCA9IG5leHQueCAtIHByZXYueDtcbiAgICBjb25zdCB2eSA9IG5leHQueSAtIHByZXYueTtcbiAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KHZ4LCB2eSkgfHwgMTtcbiAgICBzYW1wbGVzW2ldLmR4ID0gdnggLyBsZW47XG4gICAgc2FtcGxlc1tpXS5keSA9IHZ5IC8gbGVuO1xuICAgIHNhbXBsZXNbaV0uYW5nbGUgPSBNYXRoLmF0YW4yKHNhbXBsZXNbaV0uZHksIHNhbXBsZXNbaV0uZHgpO1xuICB9XG5cbiAgcmV0dXJuIHNhbXBsZXM7XG59XG5cbi8qKlxuICogQmluYXJ5LXNlYXJjaGVzIGFuZCBsaW5lYXJseSBpbnRlcnBvbGF0ZXMgVHJhY2tTYW1wbGUgYXQgYXJjIGxlbmd0aCBzIChwaXhlbHMpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2FtcGxlVHJhY2tBdFMoc2FtcGxlczogVHJhY2tTYW1wbGVbXSwgczogbnVtYmVyKTogVHJhY2tTYW1wbGUge1xuICBpZiAoc2FtcGxlcy5sZW5ndGggPT09IDApIHtcbiAgICByZXR1cm4geyB4OiBMSUZUX1RPUF9YLCB5OiBHUk9VTkRfWSAtIDIwMCwgczogMCwgZHg6IDEsIGR5OiAwLCBhbmdsZTogMCwgaXNMb29wOiBmYWxzZSwgbG9vcFJhZGl1czogMCwgbG9vcFBoYXNlOiAwIH07XG4gIH1cbiAgaWYgKHMgPD0gMCkgcmV0dXJuIHNhbXBsZXNbMF07XG4gIGNvbnN0IGxhc3QgPSBzYW1wbGVzW3NhbXBsZXMubGVuZ3RoIC0gMV07XG4gIGlmIChzID49IGxhc3QucykgcmV0dXJuIGxhc3Q7XG5cbiAgbGV0IGxvID0gMDtcbiAgbGV0IGhpID0gc2FtcGxlcy5sZW5ndGggLSAxO1xuICB3aGlsZSAobG8gKyAxIDwgaGkpIHtcbiAgICBjb25zdCBtaWQgPSAobG8gKyBoaSkgPj4gMTtcbiAgICBpZiAoc2FtcGxlc1ttaWRdLnMgPD0gcykgbG8gPSBtaWQ7XG4gICAgZWxzZSBoaSA9IG1pZDtcbiAgfVxuXG4gIGNvbnN0IGEgPSBzYW1wbGVzW2xvXTtcbiAgY29uc3QgYiA9IHNhbXBsZXNbaGldO1xuICBjb25zdCBzcGFuID0gTWF0aC5tYXgoMC4wMDAxLCBiLnMgLSBhLnMpO1xuICBjb25zdCB0ID0gKHMgLSBhLnMpIC8gc3BhbjtcblxuICAvLyBJbnRlcnBvbGF0ZSBhbmdsZSBhbG9uZyBzaG9ydGVzdCBhcmNcbiAgbGV0IGRBbmdsZSA9IGIuYW5nbGUgLSBhLmFuZ2xlO1xuICB3aGlsZSAoZEFuZ2xlID4gTWF0aC5QSSkgZEFuZ2xlIC09IE1hdGguUEkgKiAyO1xuICB3aGlsZSAoZEFuZ2xlIDwgLU1hdGguUEkpIGRBbmdsZSArPSBNYXRoLlBJICogMjtcblxuICByZXR1cm4ge1xuICAgIHg6IGEueCArIChiLnggLSBhLngpICogdCxcbiAgICB5OiBhLnkgKyAoYi55IC0gYS55KSAqIHQsXG4gICAgcyxcbiAgICBkeDogYS5keCArIChiLmR4IC0gYS5keCkgKiB0LFxuICAgIGR5OiBhLmR5ICsgKGIuZHkgLSBhLmR5KSAqIHQsXG4gICAgYW5nbGU6IGEuYW5nbGUgKyBkQW5nbGUgKiB0LFxuICAgIGlzTG9vcDogYS5pc0xvb3AgfHwgYi5pc0xvb3AsXG4gICAgbG9vcFJhZGl1czogYS5pc0xvb3AgPyBhLmxvb3BSYWRpdXMgOiBiLmxvb3BSYWRpdXMsXG4gICAgbG9vcFBoYXNlOiBhLmxvb3BQaGFzZSArIChiLmxvb3BQaGFzZSAtIGEubG9vcFBoYXNlKSAqIHQsXG4gIH07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgUGh5c2ljc0NhbGxiYWNrcyB7XG4gIG9uRGlub0Jvb3N0OiAoZGlubzogRGlub1BsYWNlbWVudCwgYm9vc3RTcGVlZDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkxvb3BBcGV4OiAoKSA9PiB2b2lkO1xuICBvblN0YWxsU3RhcnQ6IChyZWFzb246IHN0cmluZywgaXNMb29wU3RhbGw6IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uU3RhbGxUaXBPdmVyOiAocmVhc29uOiBzdHJpbmcsIGlzTG9vcFN0YWxsOiBib29sZWFuKSA9PiB2b2lkO1xuICBvbkZpbmlzaDogKHRocmlsbFNjb3JlOiBudW1iZXIsIHN0YXJzOiBudW1iZXIpID0+IHZvaWQ7XG59XG5cbi8qKlxuICogUmVhbC10aW1lIENvbnNlcnZhdGlvbiBvZiBFbmVyZ3kgcm9sbGVyLWNvYXN0ZXIgcGh5c2ljcyBzaW11bGF0aW9uLlxuICovXG5leHBvcnQgY2xhc3MgQ29hc3RlclBoeXNpY3Mge1xuICBwdWJsaWMgc2FtcGxlczogVHJhY2tTYW1wbGVbXSA9IFtdO1xuICBwdWJsaWMgcyA9IDA7IC8vIGN1cnJlbnQgYXJjLWxlbmd0aCBpbiBwaXhlbHNcbiAgcHVibGljIHNwZWVkTXMgPSAwOyAvLyB0YW5nZW50aWFsIHNwZWVkIGluIG0vcyAoY2FuIGdvIG5lZ2F0aXZlIHdoZW4gcm9sbGluZyBiYWNrd2FyZClcbiAgcHVibGljIGxpZnRFbmRTID0gMDtcbiAgcHVibGljIHRvdGFsTGVuZ3RoUyA9IDA7XG4gIHB1YmxpYyBpbkxpZnRQaGFzZSA9IHRydWU7XG4gIHB1YmxpYyByb2xsaW5nQmFjayA9IGZhbHNlO1xuICBwdWJsaWMgcm9sbEJhY2tUaW1lciA9IDA7XG4gIHB1YmxpYyB0aXBwZWRPdmVyID0gZmFsc2U7XG4gIHB1YmxpYyBmaW5pc2hlZCA9IGZhbHNlO1xuICBwdWJsaWMgc3RhbGxSZWFzb24gPSAnJztcbiAgcHVibGljIGlzTG9vcFN0YWxsID0gZmFsc2U7XG5cbiAgLy8gRW5lcmd5IHRyYWNraW5nIChrSilcbiAgcHVibGljIGluaXRpYWxFbmVyZ3lLSiA9IDMyMDtcbiAgcHVibGljIHRoZXJtYWxLSiA9IDA7XG4gIHB1YmxpYyBkaW5vQm9vc3RLSiA9IDA7XG5cbiAgLy8gVGhyaWxsIG1ldHJpY3NcbiAgcHVibGljIHBlYWtTcGVlZE1zID0gMDtcbiAgcHVibGljIG1heEhlaWdodE0gPSAwO1xuICBwdWJsaWMgbG9vcHNDbGVhcmVkID0gMDtcbiAgcHVibGljIGRpbm9DaGVlcnNDb3VudCA9IDA7XG4gIHB1YmxpYyBoaWxsQ3Jlc3RzQ291bnQgPSAwO1xuXG4gIHByaXZhdGUgZnJpY3Rpb24gPSAwLjAxMjtcbiAgcHJpdmF0ZSBkaW5vczogRGlub1BsYWNlbWVudFtdID0gW107XG4gIHByaXZhdGUgdHJpZ2dlcmVkRGlub3MgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBsb29wV2hvb3NoZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsYXN0RHkgPSAwO1xuICBwcml2YXRlIGxldmVsOiBMZXZlbENvbmZpZyB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyByZXNldChzYW1wbGVzOiBUcmFja1NhbXBsZVtdLCBsZXZlbDogTGV2ZWxDb25maWcpOiB2b2lkIHtcbiAgICB0aGlzLnNhbXBsZXMgPSBzYW1wbGVzO1xuICAgIHRoaXMubGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLmZyaWN0aW9uID0gbGV2ZWwuZnJpY3Rpb247XG4gICAgdGhpcy5kaW5vcyA9IGxldmVsLmRpbm9zO1xuICAgIHRoaXMudHJpZ2dlcmVkRGlub3MuY2xlYXIoKTtcbiAgICB0aGlzLmxvb3BXaG9vc2hlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy50b3RhbExlbmd0aFMgPSBzYW1wbGVzLmxlbmd0aCA+IDAgPyBzYW1wbGVzW3NhbXBsZXMubGVuZ3RoIC0gMV0ucyA6IDE7XG4gICAgLy8gRmluZCBhcmMgbGVuZ3RoIGF0IGxpZnQgaGlsbCBjcmVzdCAoeCA+PSBMSUZUX1RPUF9YKVxuICAgIGNvbnN0IGNyZXN0SWR4ID0gc2FtcGxlcy5maW5kSW5kZXgoKHB0KSA9PiBwdC54ID49IExJRlRfVE9QX1ggLSAyKTtcbiAgICB0aGlzLmxpZnRFbmRTID0gY3Jlc3RJZHggPj0gMCA/IHNhbXBsZXNbY3Jlc3RJZHhdLnMgOiAwO1xuXG4gICAgLy8gU3RhcnQgcGFydHdheSB1cCB0aGUgbGlmdCBoaWxsIGZvciBpbW1lZGlhdGUgZXhjaXRpbmcgY2xpbWIgdG8gdGhlIGNyZXN0XG4gICAgdGhpcy5zID0gTWF0aC5tYXgoMCwgdGhpcy5saWZ0RW5kUyAqIDAuNDUpO1xuICAgIHRoaXMuc3BlZWRNcyA9IDEzLjU7IC8vIGNoYWluLWxpZnQgY2xpbWIgc3BlZWQgKGJyaXNrIGFuZCBmdW4pXG4gICAgdGhpcy5pbkxpZnRQaGFzZSA9IHRydWU7XG4gICAgdGhpcy5yb2xsaW5nQmFjayA9IGZhbHNlO1xuICAgIHRoaXMucm9sbEJhY2tUaW1lciA9IDA7XG4gICAgdGhpcy50aXBwZWRPdmVyID0gZmFsc2U7XG4gICAgdGhpcy5maW5pc2hlZCA9IGZhbHNlO1xuICAgIHRoaXMuc3RhbGxSZWFzb24gPSAnJztcbiAgICB0aGlzLmlzTG9vcFN0YWxsID0gZmFsc2U7XG5cbiAgICBjb25zdCBjcmVzdFkgPSBjcmVzdElkeCA+PSAwID8gc2FtcGxlc1tjcmVzdElkeF0ueSA6IG1ldGVyc1RvWShsZXZlbC5saWZ0SGVpZ2h0TSk7XG4gICAgY29uc3QgY3Jlc3RIID0geVRvTWV0ZXJzKGNyZXN0WSk7XG4gICAgY29uc3QgcmVsZWFzZVNwZWVkID0gNC4yO1xuICAgIHRoaXMuaW5pdGlhbEVuZXJneUtKID0gKFRSQUlOX01BU1MgKiBHUkFWSVRZICogY3Jlc3RIICsgMC41ICogVFJBSU5fTUFTUyAqIHJlbGVhc2VTcGVlZCAqIHJlbGVhc2VTcGVlZCkgLyAxMDAwO1xuICAgIHRoaXMudGhlcm1hbEtKID0gMDtcbiAgICB0aGlzLmRpbm9Cb29zdEtKID0gMDtcblxuICAgIHRoaXMucGVha1NwZWVkTXMgPSByZWxlYXNlU3BlZWQ7XG4gICAgdGhpcy5tYXhIZWlnaHRNID0gY3Jlc3RIO1xuICAgIHRoaXMubG9vcHNDbGVhcmVkID0gMDtcbiAgICB0aGlzLmRpbm9DaGVlcnNDb3VudCA9IDA7XG4gICAgdGhpcy5oaWxsQ3Jlc3RzQ291bnQgPSAwO1xuICAgIHRoaXMubGFzdER5ID0gMDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRFbmVyZ3lTbmFwc2hvdCgpOiBFbmVyZ3lTbmFwc2hvdCB7XG4gICAgY29uc3Qgc2FtcGxlID0gc2FtcGxlVHJhY2tBdFModGhpcy5zYW1wbGVzLCB0aGlzLnMpO1xuICAgIGNvbnN0IGggPSB5VG9NZXRlcnMoc2FtcGxlLnkpO1xuICAgIGNvbnN0IHYgPSBNYXRoLmFicyh0aGlzLnNwZWVkTXMpO1xuICAgIGNvbnN0IHBlS0ogPSAoVFJBSU5fTUFTUyAqIEdSQVZJVFkgKiBoKSAvIDEwMDA7XG4gICAgY29uc3Qga2VLSiA9ICgwLjUgKiBUUkFJTl9NQVNTICogdiAqIHYpIC8gMTAwMDtcbiAgICBjb25zdCB0b3RhbE1lY2hhbmljYWxLSiA9IHBlS0ogKyBrZUtKO1xuICAgIGNvbnN0IG1heEJhcktKID0gTWF0aC5tYXgodGhpcy5pbml0aWFsRW5lcmd5S0ogKiAxLjI1LCB0b3RhbE1lY2hhbmljYWxLSiArIHRoaXMudGhlcm1hbEtKLCAzNTApO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIGhlaWdodE06IGgsXG4gICAgICBzcGVlZE1zOiB0aGlzLnNwZWVkTXMsXG4gICAgICBwZUtKLFxuICAgICAga2VLSixcbiAgICAgIHRoZXJtYWxLSjogdGhpcy50aGVybWFsS0osXG4gICAgICBkaW5vQm9vc3RLSjogdGhpcy5kaW5vQm9vc3RLSixcbiAgICAgIHRvdGFsTWVjaGFuaWNhbEtKLFxuICAgICAgaW5pdGlhbEVuZXJneUtKOiB0aGlzLmluaXRpYWxFbmVyZ3lLSixcbiAgICAgIG1heEJhcktKLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyLCBjYjogUGh5c2ljc0NhbGxiYWNrcyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRpcHBlZE92ZXIgfHwgdGhpcy5maW5pc2hlZCB8fCB0aGlzLnNhbXBsZXMubGVuZ3RoIDwgMikgcmV0dXJuO1xuXG4gICAgLy8gU3Vic3RlcCBhdCAxMjBIeiBmb3IgY3Jpc3AgZW5lcmd5IGNvbnNlcnZhdGlvblxuICAgIGNvbnN0IHN1YnN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKGR0ICogMTIwKSk7XG4gICAgY29uc3QgaGR0ID0gZHQgLyBzdWJzdGVwcztcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3Vic3RlcHM7IGkrKykge1xuICAgICAgaWYgKHRoaXMudGlwcGVkT3ZlciB8fCB0aGlzLmZpbmlzaGVkKSBicmVhaztcbiAgICAgIHRoaXMuc3Vic3RlcChoZHQsIGNiKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN1YnN0ZXAoZHQ6IG51bWJlciwgY2I6IFBoeXNpY3NDYWxsYmFja3MpOiB2b2lkIHtcbiAgICAvLyAxLiBDaGFpbi1saWZ0IHBoYXNlIHVwIHRvIHRoZSBsaWZ0IGNyZXN0XG4gICAgaWYgKHRoaXMuaW5MaWZ0UGhhc2UpIHtcbiAgICAgIGNvbnN0IGxpZnRTcGVlZE1zID0gMTUuMDtcbiAgICAgIHRoaXMuc3BlZWRNcyA9IGxpZnRTcGVlZE1zO1xuICAgICAgdGhpcy5zICs9IGxpZnRTcGVlZE1zICogUFhfUEVSX01FVEVSICogZHQ7XG4gICAgICBpZiAodGhpcy5zID49IHRoaXMubGlmdEVuZFMpIHtcbiAgICAgICAgdGhpcy5zID0gdGhpcy5saWZ0RW5kUztcbiAgICAgICAgdGhpcy5pbkxpZnRQaGFzZSA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNwZWVkTXMgPSA0LjI7IC8vIHNtb290aCBjcmVzdCByZWxlYXNlIHNwZWVkXG4gICAgICAgIGNvbnN0IHNhbXBsZSA9IHNhbXBsZVRyYWNrQXRTKHRoaXMuc2FtcGxlcywgdGhpcy5zKTtcbiAgICAgICAgY29uc3QgaCA9IHlUb01ldGVycyhzYW1wbGUueSk7XG4gICAgICAgIHRoaXMuaW5pdGlhbEVuZXJneUtKID0gKFRSQUlOX01BU1MgKiBHUkFWSVRZICogaCArIDAuNSAqIFRSQUlOX01BU1MgKiB0aGlzLnNwZWVkTXMgKiB0aGlzLnNwZWVkTXMpIC8gMTAwMDtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBzYW1wbGUgPSBzYW1wbGVUcmFja0F0Uyh0aGlzLnNhbXBsZXMsIHRoaXMucyk7XG5cbiAgICAvLyAyLiBDaGVjayBmaW5pc2ggc3RhdGlvbiBlbnRyeVxuICAgIGlmIChzYW1wbGUueCA+PSBTVEFUSU9OX1ggLSA2MCAmJiAhc2FtcGxlLmlzTG9vcCAmJiAhdGhpcy5yb2xsaW5nQmFjaykge1xuICAgICAgLy8gU21vb3RobHkgYnJha2UgaW5zaWRlIHN0YXRpb25cbiAgICAgIHRoaXMuc3BlZWRNcyA9IE1hdGgubWF4KDAsIHRoaXMuc3BlZWRNcyAtIDI0ICogZHQpO1xuICAgICAgdGhpcy5zICs9IHRoaXMuc3BlZWRNcyAqIFBYX1BFUl9NRVRFUiAqIGR0O1xuICAgICAgaWYgKHNhbXBsZS54ID49IFNUQVRJT05fWCArIDE4IHx8IHRoaXMuc3BlZWRNcyA8PSAwLjUpIHtcbiAgICAgICAgdGhpcy5maW5pc2hlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuc3BlZWRNcyA9IDA7XG4gICAgICAgIGNvbnN0IHsgdGhyaWxsLCBzdGFycyB9ID0gdGhpcy5jb21wdXRlVGhyaWxsU2NvcmUoKTtcbiAgICAgICAgY2Iub25GaW5pc2godGhyaWxsLCBzdGFycyk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gMy4gQ2hlY2sgZnJpZW5kbHkgZGlub3NhdXIgY2hlZXIgYm9vc3QhXG4gICAgaWYgKCF0aGlzLnJvbGxpbmdCYWNrKSB7XG4gICAgICBmb3IgKGNvbnN0IGRpbm8gb2YgdGhpcy5kaW5vcykge1xuICAgICAgICBpZiAodGhpcy50cmlnZ2VyZWREaW5vcy5oYXMoZGluby5pZCkpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkaW5vWSA9IEdST1VORF9ZIC0gNTg7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHNhbXBsZS54IC0gZGluby54LCBzYW1wbGUueSAtIGRpbm9ZKTtcbiAgICAgICAgaWYgKGRpc3QgPD0gZGluby5yYWRpdXMpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJlZERpbm9zLmFkZChkaW5vLmlkKTtcbiAgICAgICAgICBjb25zdCB2QmVmb3JlID0gdGhpcy5zcGVlZE1zO1xuICAgICAgICAgIGNvbnN0IHZBZnRlciA9IE1hdGgubWF4KHZCZWZvcmUsIDApICsgZGluby5ib29zdFNwZWVkO1xuICAgICAgICAgIGNvbnN0IGFkZGVkS0ogPSAoMC41ICogVFJBSU5fTUFTUyAqICh2QWZ0ZXIgKiB2QWZ0ZXIgLSB2QmVmb3JlICogdkJlZm9yZSkpIC8gMTAwMDtcbiAgICAgICAgICB0aGlzLmRpbm9Cb29zdEtKICs9IE1hdGgubWF4KDAsIGFkZGVkS0opO1xuICAgICAgICAgIHRoaXMuc3BlZWRNcyA9IHZBZnRlcjtcbiAgICAgICAgICB0aGlzLmRpbm9DaGVlcnNDb3VudCArPSAxO1xuICAgICAgICAgIGNiLm9uRGlub0Jvb3N0KGRpbm8sIGRpbm8uYm9vc3RTcGVlZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBMb29wIGNlbnRyaXBldGFsIGZvcmNlIGNoZWNrIG5lYXIgdGhlIHRvcCBvZiBhIHZlcnRpY2FsIGxvb3BcbiAgICBpZiAoc2FtcGxlLmlzTG9vcCAmJiAhdGhpcy5yb2xsaW5nQmFjaykge1xuICAgICAgY29uc3QgbmVhclRvcCA9IHNhbXBsZS5sb29wUGhhc2UgPiBNYXRoLlBJICogMC43MiAmJiBzYW1wbGUubG9vcFBoYXNlIDwgTWF0aC5QSSAqIDEuMjg7XG4gICAgICBpZiAobmVhclRvcCkge1xuICAgICAgICBjb25zdCByYWRpdXNNID0gTWF0aC5tYXgoMy41LCBzYW1wbGUubG9vcFJhZGl1cyAvIFBYX1BFUl9NRVRFUik7XG4gICAgICAgIGNvbnN0IG1pblNwZWVkVG9wID0gTWF0aC5zcXJ0KEdSQVZJVFkgKiByYWRpdXNNICogMC43Mik7XG4gICAgICAgIGlmICh0aGlzLnNwZWVkTXMgPCBtaW5TcGVlZFRvcCkge1xuICAgICAgICAgIHRoaXMucm9sbGluZ0JhY2sgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuaXNMb29wU3RhbGwgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuc3RhbGxSZWFzb24gPVxuICAgICAgICAgICAgJ1RvbyBzbG93IGF0IHRoZSB0b3Agb2YgdGhlIGxvb3AhIEJ1aWxkIGEgdGFsbGVyIGRyb3Agb3Igc21hbGxlciBsb29wIHNvIEtFID0gXHUwMEJEbXZcdTAwQjIga2VlcHMgeW91IG9uIHRoZSB0cmFjay4nO1xuICAgICAgICAgIHRoaXMuc3BlZWRNcyA9IC0yLjg7XG4gICAgICAgICAgY2Iub25TdGFsbFN0YXJ0KHRoaXMuc3RhbGxSZWFzb24sIHRydWUpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfSBlbHNlIGlmICghdGhpcy5sb29wV2hvb3NoZWQgJiYgc2FtcGxlLmxvb3BQaGFzZSA+PSBNYXRoLlBJICogMC45NSkge1xuICAgICAgICAgIHRoaXMubG9vcFdob29zaGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLmxvb3BzQ2xlYXJlZCArPSAxO1xuICAgICAgICAgIGNiLm9uTG9vcEFwZXgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvb3BXaG9vc2hlZCA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIDUuIENvbnNlcnZhdGlvbiBvZiBFbmVyZ3kgdGFuZ2VudGlhbCBkeW5hbWljczpcbiAgICAvLyBJbiBzY3JlZW4gY29vcmRpbmF0ZXMsICt5IGlzIGRvd253YXJkLCBzbyBzYW1wbGUuZHkgPSArc2luKGRvd253YXJkIHNsb3BlKS5cbiAgICAvLyBHcmF2aXRhdGlvbmFsIHRhbmdlbnRpYWwgYWNjZWxlcmF0aW9uID0gK2cgKiBkeS5cbiAgICBjb25zdCBhR3JhdiA9IEdSQVZJVFkgKiBzYW1wbGUuZHk7XG4gICAgY29uc3Qgc3BlZWRTaWduID0gdGhpcy5zcGVlZE1zID49IDAgPyAxIDogLTE7XG4gICAgY29uc3QgY29zU2xvcGUgPSBNYXRoLmFicyhzYW1wbGUuZHgpO1xuICAgIGNvbnN0IGFGcmljdGlvbiA9IC1zcGVlZFNpZ24gKiAodGhpcy5mcmljdGlvbiAqIEdSQVZJVFkgKiBjb3NTbG9wZSArIEFJUl9EUkFHX0NPRUZGICogdGhpcy5zcGVlZE1zICogdGhpcy5zcGVlZE1zKTtcblxuICAgIGNvbnN0IG9sZFYgPSB0aGlzLnNwZWVkTXM7XG4gICAgbGV0IG5ld1YgPSBvbGRWICsgKGFHcmF2ICsgYUZyaWN0aW9uKSAqIGR0O1xuXG4gICAgLy8gQWNjdW11bGF0ZSB0aGVybWFsIHdvcmsgZG9uZSBieSBmcmljdGlvbiAmIGRyYWcgKGFsd2F5cyBwb3NpdGl2ZSBrSilcbiAgICBjb25zdCBkc01ldGVycyA9IE1hdGguYWJzKG9sZFYpICogZHQ7XG4gICAgY29uc3QgbG9zc0tKID0gKFRSQUlOX01BU1MgKiBNYXRoLmFicyhhRnJpY3Rpb24pICogZHNNZXRlcnMpIC8gMTAwMDtcbiAgICB0aGlzLnRoZXJtYWxLSiArPSBsb3NzS0o7XG5cbiAgICAvLyBUcmFjayBoaWxsIGNyZXN0cyBmb3IgdGhyaWxsIHNjb3JlXG4gICAgaWYgKCFzYW1wbGUuaXNMb29wICYmIHRoaXMubGFzdER5IDwgLTAuMTUgJiYgc2FtcGxlLmR5ID49IC0wLjA1ICYmIG5ld1YgPiAzKSB7XG4gICAgICB0aGlzLmhpbGxDcmVzdHNDb3VudCArPSAxO1xuICAgIH1cbiAgICB0aGlzLmxhc3REeSA9IHNhbXBsZS5keTtcblxuICAgIC8vIDYuIERldGVjdCB1cGhpbGwgc3RhbGwgLT4gcm9sbGJhY2sgLT4gaHVtb3JvdXMgdGlwLW92ZXJcbiAgICBpZiAoIXRoaXMucm9sbGluZ0JhY2sgJiYgbmV3ViA8PSAwLjE1ICYmIHNhbXBsZS5keSA8IC0wLjA4KSB7XG4gICAgICB0aGlzLnJvbGxpbmdCYWNrID0gdHJ1ZTtcbiAgICAgIHRoaXMuaXNMb29wU3RhbGwgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3RhbGxSZWFzb24gPVxuICAgICAgICAnTm90IGVub3VnaCBLaW5ldGljIEVuZXJneSB0byBjbGVhciB0aGF0IGhpbGwhIFdoZW4gUEUgPSBtZ2ggZXhjZWVkcyByZW1haW5pbmcgZW5lcmd5LCB0aGUgdHJhaW4gc3RhbGxzIGFuZCByb2xscyBiYWNrLic7XG4gICAgICBuZXdWID0gLTAuNjtcbiAgICAgIGNiLm9uU3RhbGxTdGFydCh0aGlzLnN0YWxsUmVhc29uLCBmYWxzZSk7XG4gICAgfVxuXG4gICAgdGhpcy5zcGVlZE1zID0gbmV3VjtcbiAgICB0aGlzLnMgPSBNYXRoLm1heCh0aGlzLmxpZnRFbmRTLCBNYXRoLm1pbih0aGlzLnRvdGFsTGVuZ3RoUywgdGhpcy5zICsgdGhpcy5zcGVlZE1zICogUFhfUEVSX01FVEVSICogZHQpKTtcblxuICAgIGlmICh0aGlzLnNwZWVkTXMgPiB0aGlzLnBlYWtTcGVlZE1zKSB0aGlzLnBlYWtTcGVlZE1zID0gdGhpcy5zcGVlZE1zO1xuICAgIGNvbnN0IGN1ckggPSB5VG9NZXRlcnMoc2FtcGxlLnkpO1xuICAgIGlmIChjdXJIID4gdGhpcy5tYXhIZWlnaHRNKSB0aGlzLm1heEhlaWdodE0gPSBjdXJIO1xuXG4gICAgaWYgKHRoaXMucm9sbGluZ0JhY2spIHtcbiAgICAgIHRoaXMucm9sbEJhY2tUaW1lciArPSBkdDtcbiAgICAgIGlmICh0aGlzLnJvbGxCYWNrVGltZXIgPj0gMC44NSB8fCB0aGlzLnMgPD0gdGhpcy5saWZ0RW5kUyArIDEwKSB7XG4gICAgICAgIHRoaXMudGlwcGVkT3ZlciA9IHRydWU7XG4gICAgICAgIHRoaXMuc3BlZWRNcyA9IDA7XG4gICAgICAgIGNiLm9uU3RhbGxUaXBPdmVyKHRoaXMuc3RhbGxSZWFzb24sIHRoaXMuaXNMb29wU3RhbGwpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZVRocmlsbFNjb3JlKCk6IHsgdGhyaWxsOiBudW1iZXI7IHN0YXJzOiBudW1iZXIgfSB7XG4gICAgY29uc3Qgc3BlZWRQdHMgPSBNYXRoLnJvdW5kKHRoaXMucGVha1NwZWVkTXMgKiAxNik7XG4gICAgY29uc3QgbG9vcFB0cyA9IHRoaXMubG9vcHNDbGVhcmVkICogMjgwO1xuICAgIGNvbnN0IGNyZXN0UHRzID0gdGhpcy5oaWxsQ3Jlc3RzQ291bnQgKiA5NTtcbiAgICBjb25zdCBkaW5vUHRzID0gdGhpcy5kaW5vQ2hlZXJzQ291bnQgKiAxNDA7XG4gICAgY29uc3QgdGhyaWxsID0gc3BlZWRQdHMgKyBsb29wUHRzICsgY3Jlc3RQdHMgKyBkaW5vUHRzO1xuXG4gICAgY29uc3QgdGFyZ2V0ID0gdGhpcy5sZXZlbD8udGFyZ2V0VGhyaWxsID8/IDUwMDtcbiAgICBsZXQgc3RhcnMgPSAxO1xuICAgIGlmICh0aHJpbGwgPj0gdGFyZ2V0ICogMC43Mikgc3RhcnMgPSAyO1xuICAgIGlmICh0aHJpbGwgPj0gdGFyZ2V0ICYmICghdGhpcy5sZXZlbD8ucmVxdWlyZUxvb3AgfHwgdGhpcy5sb29wc0NsZWFyZWQgPj0gMSkpIHtcbiAgICAgIHN0YXJzID0gMztcbiAgICB9XG4gICAgcmV0dXJuIHsgdGhyaWxsLCBzdGFycyB9O1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgTEVWRUxTLCBQSUVDRV9MQUJFTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgRW5lcmd5U25hcHNob3QsIExldmVsQ29uZmlnLCBQaWVjZVR5cGUsIFBsYXlNb2RlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnRHYW1lOiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZVJpZGU6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXRUcmFjazogKCkgPT4gdm9pZDtcbiAgb25BZGRQaWVjZTogKHBpZWNlOiBQaWVjZVR5cGUpID0+IHZvaWQ7XG4gIG9uRGVsZXRlU2VsZWN0ZWROb2RlOiAoKSA9PiB2b2lkO1xuICBvbkFkanVzdExvb3BSYWRpdXM6IChkZWx0YTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkNoYW5nZUxldmVsOiAoZGVsdGE6IG51bWJlcikgPT4gdm9pZDtcbiAgb25OZXh0TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIEJ1dHRvblJlZiB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdWJMYWJlbD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgYmFzZUNvbG9yOiBudW1iZXI7XG4gIGRpc2FibGVkOiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgSHVkT3ZlcmxheSB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHJpdmF0ZSBjYjogSHVkQ2FsbGJhY2tzO1xuXG4gIC8vIFJvb3QgSFVEIGxheWVycyAoYWxsIHNjcm9sbEZhY3RvciAwKVxuICBwdWJsaWMgaHVkUm9vdDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHVibGljIHRpdGxlUm9vdDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHVibGljIG1vZGFsUm9vdDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBUb3AgYmFyIGVsZW1lbnRzXG4gIHByaXZhdGUgdG9wTGVmdFBhbmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxldmVsTmFtZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFyc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuITogQnV0dG9uUmVmO1xuICBwcml2YXRlIHByZXZMdmxCdG4hOiBCdXR0b25SZWY7XG4gIHByaXZhdGUgbmV4dEx2bEJ0biE6IEJ1dHRvblJlZjtcblxuICAvLyBFbmVyZ3kgZ2F1Z2UgcGFuZWwgKHRvcC1yaWdodClcbiAgcHJpdmF0ZSBlbmVyZ3lQYW5lbDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBlbmVyZ3lCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwZUZpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUga2VGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRoRmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0b3RhbEZpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGVWYWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUga2VWYWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGhWYWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3BlZWRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGVpZ2h0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRpbm9CYWRnZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmVyZ3lCYXJXaWR0aCA9IDE0ODtcblxuICAvLyBCb3R0b20gYnVpbGQgZG9ja1xuICBwcml2YXRlIGJvdHRvbURvY2s6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZG9ja0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRlc2lnbmVySW1nITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRpcFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwaWVjZUJ1dHRvbnM6IE1hcDxQaWVjZVR5cGUsIEJ1dHRvblJlZj4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgcmlkZUJ0biE6IEJ1dHRvblJlZjtcbiAgcHJpdmF0ZSByZXNldEJ0biE6IEJ1dHRvblJlZjtcbiAgcHJpdmF0ZSBkZWxldGVOb2RlQnRuITogQnV0dG9uUmVmO1xuICBwcml2YXRlIGxvb3BNaW51c0J0biE6IEJ1dHRvblJlZjtcbiAgcHJpdmF0ZSBsb29wUGx1c0J0biE6IEJ1dHRvblJlZjtcblxuICAvLyBUaXRsZSBlbGVtZW50c1xuICBwcml2YXRlIHRpdGxlQmFja2Ryb3AhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHRpdGxlQ2FyZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVQbGF5QnRuITogQnV0dG9uUmVmO1xuXG4gIC8vIE1vZGFsIGVsZW1lbnRzIChzdGFsbCAvIHZpY3RvcnkpXG4gIHByaXZhdGUgbW9kYWxCYWNrZHJvcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgbW9kYWxDYXJkITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtb2RhbENhcmRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtb2RhbFRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbW9kYWxTdGFycyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG1vZGFsQm9keSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG1vZGFsU3RhdHMhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtb2RhbFByaW1hcnlCdG4hOiBCdXR0b25SZWY7XG4gIHByaXZhdGUgbW9kYWxTZWNvbmRhcnlCdG4hOiBCdXR0b25SZWY7XG4gIHByaXZhdGUgbW9kYWxJc1ZpY3RvcnkgPSBmYWxzZTtcblxuICBwcml2YXRlIGlzQ29tcGFjdCA9IGZhbHNlO1xuICBwcml2YXRlIGN1cnJlbnRNb2RlOiBQbGF5TW9kZSA9ICdlZGl0JztcbiAgcHJpdmF0ZSB1bmxvY2tlZFBpZWNlczogUGllY2VUeXBlW10gPSBbJ2hpbGwnLCAnZGlwJ107XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSwgY2I6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmNiID0gY2I7XG5cbiAgICB0aGlzLmh1ZFJvb3QgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUwMCk7XG4gICAgdGhpcy50b3BMZWZ0UGFuZWwgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuZW5lcmd5UGFuZWwgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuYm90dG9tRG9jayA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5odWRSb290LmFkZChbdGhpcy50b3BMZWZ0UGFuZWwsIHRoaXMuZW5lcmd5UGFuZWwsIHRoaXMuYm90dG9tRG9ja10pO1xuXG4gICAgdGhpcy5tb2RhbFJvb3QgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDY1MCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy50aXRsZVJvb3QgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDcwMCk7XG5cbiAgICB0aGlzLmJ1aWxkVG9wTGVmdFBhbmVsKCk7XG4gICAgdGhpcy5idWlsZEVuZXJneVBhbmVsKCk7XG4gICAgdGhpcy5idWlsZEJvdHRvbURvY2soKTtcbiAgICB0aGlzLmJ1aWxkTW9kYWwoKTtcbiAgICB0aGlzLmJ1aWxkVGl0bGVTY3JlZW4oKTtcblxuICAgIHRoaXMuaHVkUm9vdC5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgdGhpcy5tb2RhbFJvb3Quc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICAgIHRoaXMudGl0bGVSb290LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGlsbEJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZCxcbiAgICBmb250U2l6ZSA9IDE4LFxuICAgIHN1YlRleHQ/OiBzdHJpbmdcbiAgKTogQnV0dG9uUmVmIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLnNjZW5lLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLnNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIHN1YlRleHQgPyAtNyA6IDAsIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHtmb250U2l6ZX1weGAsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMzYjFkMGEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgbGV0IHN1YkxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IHVuZGVmaW5lZDtcbiAgICBpZiAoc3ViVGV4dCkge1xuICAgICAgc3ViTGFiZWwgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgICAudGV4dCgwLCAxMSwgc3ViVGV4dCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZWYzYzcnLFxuICAgICAgICAgIHN0cm9rZTogJyMzYjFkMGEnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29udGFpbmVyLmFkZChbYmcsIGxhYmVsLCBzdWJMYWJlbF0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb250YWluZXIuYWRkKFtiZywgbGFiZWxdKTtcbiAgICB9XG5cbiAgICBjb25zdCByZWY6IEJ1dHRvblJlZiA9IHsgY29udGFpbmVyLCBiZywgbGFiZWwsIHN1YkxhYmVsLCB3LCBoLCBiYXNlQ29sb3I6IGNvbG9yLCBkaXNhYmxlZDogZmFsc2UgfTtcbiAgICB0aGlzLmRyYXdCdXR0b25CZyhyZWYsIGNvbG9yLCBmYWxzZSk7XG5cbiAgICBjb25zdCBoaXQgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC13IC8gMiwgLWggLyAyLCB3LCBoKTtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoaGl0LCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIGNvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgaWYgKHJlZi5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5kcmF3QnV0dG9uQmcocmVmLCB0aGlzLmxpZ2h0ZW5Db2xvcihyZWYuYmFzZUNvbG9yLCAwLjE0KSwgZmFsc2UpO1xuICAgICAgY29udGFpbmVyLnNldFNjYWxlKDEuMDQpO1xuICAgIH0pO1xuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhd0J1dHRvbkJnKHJlZiwgcmVmLmRpc2FibGVkID8gMHg2NDc0OGIgOiByZWYuYmFzZUNvbG9yLCBmYWxzZSk7XG4gICAgICBjb250YWluZXIuc2V0U2NhbGUoMSk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgX2x4OiBudW1iZXIsIF9seTogbnVtYmVyLCBldmVudDogUGhhc2VyLlR5cGVzLklucHV0LkV2ZW50RGF0YSkgPT4ge1xuICAgICAgZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICBpZiAocmVmLmRpc2FibGVkKSByZXR1cm47XG4gICAgICB0aGlzLmRyYXdCdXR0b25CZyhyZWYsIHJlZi5iYXNlQ29sb3IsIHRydWUpO1xuICAgICAgY29udGFpbmVyLnNldFNjYWxlKDAuOTYpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgaWYgKHJlZi5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5kcmF3QnV0dG9uQmcocmVmLCByZWYuYmFzZUNvbG9yLCBmYWxzZSk7XG4gICAgICBjb250YWluZXIuc2V0U2NhbGUoMSk7XG4gICAgfSk7XG5cbiAgICByZXR1cm4gcmVmO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QnV0dG9uQmcocmVmOiBCdXR0b25SZWYsIGNvbG9yOiBudW1iZXIsIHByZXNzZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB7IGJnLCB3LCBoIH0gPSByZWY7XG4gICAgYmcuY2xlYXIoKTtcbiAgICBjb25zdCB5T2ZmID0gcHJlc3NlZCA/IDIgOiAwO1xuICAgIC8vIERyb3Agc2hhZG93XG4gICAgYmcuZmlsbFN0eWxlKDB4M2IxZDBhLCAwLjY1KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyA0LCB3LCBoLCAxMik7XG4gICAgLy8gTWFpbiBmaWxsXG4gICAgYmcuZmlsbFN0eWxlKGNvbG9yLCAxKTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyB5T2ZmLCB3LCBoLCAxMik7XG4gICAgLy8gR2xvc3N5IHRvcCBoaWdobGlnaHRcbiAgICBiZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMjUpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyA0LCAtaCAvIDIgKyAzICsgeU9mZiwgdyAtIDgsIGggKiAwLjQyLCA4KTtcbiAgICAvLyBDcmlzcCBkYXJrIGNhcnRvb24gb3V0bGluZVxuICAgIGJnLmxpbmVTdHlsZSgzLCAweDNiMWQwYSwgMSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyB5T2ZmLCB3LCBoLCAxMik7XG4gIH1cblxuICBwcml2YXRlIGxpZ2h0ZW5Db2xvcihoZXg6IG51bWJlciwgYW10OiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHIgPSBNYXRoLm1pbigyNTUsIE1hdGgucm91bmQoKChoZXggPj4gMTYpICYgMjU1KSArIDI1NSAqIGFtdCkpO1xuICAgIGNvbnN0IGcgPSBNYXRoLm1pbigyNTUsIE1hdGgucm91bmQoKChoZXggPj4gOCkgJiAyNTUpICsgMjU1ICogYW10KSk7XG4gICAgY29uc3QgYiA9IE1hdGgubWluKDI1NSwgTWF0aC5yb3VuZCgoaGV4ICYgMjU1KSArIDI1NSAqIGFtdCkpO1xuICAgIHJldHVybiAociA8PCAxNikgfCAoZyA8PCA4KSB8IGI7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVG9wTGVmdFBhbmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5zY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwbGF0ZS5maWxsU3R5bGUoMHhmZmZiZWIsIDAuOTQpO1xuICAgIHBsYXRlLmZpbGxSb3VuZGVkUmVjdCgwLCAwLCAzMTYsIDY2LCAxNik7XG4gICAgcGxhdGUubGluZVN0eWxlKDMsIDB4NzgzNTBmLCAxKTtcbiAgICBwbGF0ZS5zdHJva2VSb3VuZGVkUmVjdCgwLCAwLCAzMTYsIDY2LCAxNik7XG4gICAgdGhpcy50b3BMZWZ0UGFuZWwuYWRkKHBsYXRlKTtcblxuICAgIHRoaXMucHJldkx2bEJ0biA9IHRoaXMuY3JlYXRlUGlsbEJ1dHRvbigyNiwgMzMsIDM2LCA0MCwgJ1x1MjVDMCcsIDB4ZjU5ZTBiLCAoKSA9PiB0aGlzLmNiLm9uQ2hhbmdlTGV2ZWwoLTEpLCAxNik7XG4gICAgdGhpcy5uZXh0THZsQnRuID0gdGhpcy5jcmVhdGVQaWxsQnV0dG9uKDIzNiwgMzMsIDM2LCA0MCwgJ1x1MjVCNicsIDB4ZjU5ZTBiLCAoKSA9PiB0aGlzLmNiLm9uQ2hhbmdlTGV2ZWwoMSksIDE2KTtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmNyZWF0ZVBpbGxCdXR0b24oMjg2LCAzMywgNDIsIDQyLCAnXHVEODNEXHVERDBBJywgMHgwMjg0YzcsICgpID0+IHRoaXMuY2Iub25Ub2dnbGVNdXRlKCksIDE3KTtcblxuICAgIHRoaXMubGV2ZWxOYW1lVGV4dCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCgxMzEsIDIwLCAnMS4gVmFsbGV5IFdhcm0tVXAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyM5YTM0MTInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3RhcnNUZXh0ID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC50ZXh0KDg0LCA0NiwgJ1x1MjYwNlx1MjYwNlx1MjYwNicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZDk3NzA2JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoMTcyLCA0NiwgJ0Jlc3Q6IDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzQ1MWEwMycsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudG9wTGVmdFBhbmVsLmFkZChbXG4gICAgICB0aGlzLnByZXZMdmxCdG4uY29udGFpbmVyLFxuICAgICAgdGhpcy5uZXh0THZsQnRuLmNvbnRhaW5lcixcbiAgICAgIHRoaXMubXV0ZUJ0bi5jb250YWluZXIsXG4gICAgICB0aGlzLmxldmVsTmFtZVRleHQsXG4gICAgICB0aGlzLnN0YXJzVGV4dCxcbiAgICAgIHRoaXMuc2NvcmVUZXh0LFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEVuZXJneVBhbmVsKCk6IHZvaWQge1xuICAgIHRoaXMuZW5lcmd5QmcgPSB0aGlzLnNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZW5lcmd5UGFuZWwuYWRkKHRoaXMuZW5lcmd5QmcpO1xuXG4gICAgY29uc3QgdyA9IDMxMDtcbiAgICBjb25zdCBoID0gMTIyO1xuICAgIHRoaXMuZW5lcmd5QmcuZmlsbFN0eWxlKDB4MWUyOTNiLCAwLjkpO1xuICAgIHRoaXMuZW5lcmd5QmcuZmlsbFJvdW5kZWRSZWN0KDAsIDAsIHcsIGgsIDE2KTtcbiAgICB0aGlzLmVuZXJneUJnLmxpbmVTdHlsZSgzLCAweGZiYmYyNCwgMSk7XG4gICAgdGhpcy5lbmVyZ3lCZy5zdHJva2VSb3VuZGVkUmVjdCgwLCAwLCB3LCBoLCAxNik7XG5cbiAgICBjb25zdCBoZWFkZXIgPSB0aGlzLnNjZW5lLmFkZC50ZXh0KDEyLCA4LCAnQ09OU0VSVkFUSU9OIE9GIEVORVJHWScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgfSk7XG5cbiAgICB0aGlzLmRpbm9CYWRnZVRleHQgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQodyAtIDEyLCA4LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjNGFkZTgwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgY29uc3QgbWFrZVJvdyA9ICh5OiBudW1iZXIsIGxhYmVsU3RyOiBzdHJpbmcsIGxhYmVsQ29sb3I6IHN0cmluZykgPT4ge1xuICAgICAgY29uc3QgbGJsID0gdGhpcy5zY2VuZS5hZGQudGV4dCgxMiwgeSwgbGFiZWxTdHIsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6IGxhYmVsQ29sb3IsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSk7XG4gICAgICBjb25zdCB0cmFjayA9IHRoaXMuc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgICB0cmFjay5maWxsU3R5bGUoMHgwZjE3MmEsIDEpO1xuICAgICAgdHJhY2suZmlsbFJvdW5kZWRSZWN0KDg4LCB5ICsgMSwgdGhpcy5lbmVyZ3lCYXJXaWR0aCwgMTMsIDYpO1xuICAgICAgdHJhY2subGluZVN0eWxlKDEuNSwgMHg0NzU1NjksIDEpO1xuICAgICAgdHJhY2suc3Ryb2tlUm91bmRlZFJlY3QoODgsIHkgKyAxLCB0aGlzLmVuZXJneUJhcldpZHRoLCAxMywgNik7XG5cbiAgICAgIGNvbnN0IGZpbGwgPSB0aGlzLnNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgdmFsID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgICAgLnRleHQodyAtIDEwLCB5LCAnMCBrSicsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwKTtcblxuICAgICAgdGhpcy5lbmVyZ3lQYW5lbC5hZGQoW2xibCwgdHJhY2ssIGZpbGwsIHZhbF0pO1xuICAgICAgcmV0dXJuIHsgZmlsbCwgdmFsIH07XG4gICAgfTtcblxuICAgIGNvbnN0IHBlUm93ID0gbWFrZVJvdygzMCwgJ1BFID0gbWdoJywgJyMzOGJkZjgnKTtcbiAgICB0aGlzLnBlRmlsbCA9IHBlUm93LmZpbGw7XG4gICAgdGhpcy5wZVZhbFRleHQgPSBwZVJvdy52YWw7XG5cbiAgICBjb25zdCBrZVJvdyA9IG1ha2VSb3coNTAsICdLRSA9IFx1MDBCRG12XHUwMEIyJywgJyNmYmJmMjQnKTtcbiAgICB0aGlzLmtlRmlsbCA9IGtlUm93LmZpbGw7XG4gICAgdGhpcy5rZVZhbFRleHQgPSBrZVJvdy52YWw7XG5cbiAgICBjb25zdCB0aFJvdyA9IG1ha2VSb3coNzAsICdUaGVybWFsJywgJyNmYjcxODUnKTtcbiAgICB0aGlzLnRoRmlsbCA9IHRoUm93LmZpbGw7XG4gICAgdGhpcy50aFZhbFRleHQgPSB0aFJvdy52YWw7XG5cbiAgICAvLyBTdGFja2VkIFRvdGFsIENvbnNlcnZhdGlvbiBiYXJcbiAgICBjb25zdCB0b3RMYmwgPSB0aGlzLnNjZW5lLmFkZC50ZXh0KDEyLCA5MCwgJ1RvdGFsIEUnLCB7XG4gICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgfSk7XG4gICAgY29uc3QgdG90VHJhY2sgPSB0aGlzLnNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRvdFRyYWNrLmZpbGxTdHlsZSgweDBmMTcyYSwgMSk7XG4gICAgdG90VHJhY2suZmlsbFJvdW5kZWRSZWN0KDg4LCA5MSwgdGhpcy5lbmVyZ3lCYXJXaWR0aCwgOCwgNCk7XG4gICAgdGhpcy50b3RhbEZpbGwgPSB0aGlzLnNjZW5lLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5zcGVlZFRleHQgPSB0aGlzLnNjZW5lLmFkZC50ZXh0KDEyLCAxMDQsICdTcGVlZDogMC4wIG0vcycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6ICcjZmRlMDQ3JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5oZWlnaHRUZXh0ID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC50ZXh0KHcgLSAxMiwgMTA0LCAnSGVpZ2h0OiAwLjAgbScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcblxuICAgIHRoaXMuZW5lcmd5UGFuZWwuYWRkKFtoZWFkZXIsIHRoaXMuZGlub0JhZGdlVGV4dCwgdG90TGJsLCB0b3RUcmFjaywgdGhpcy50b3RhbEZpbGwsIHRoaXMuc3BlZWRUZXh0LCB0aGlzLmhlaWdodFRleHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCb3R0b21Eb2NrKCk6IHZvaWQge1xuICAgIHRoaXMuZG9ja0JnID0gdGhpcy5zY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJvdHRvbURvY2suYWRkKHRoaXMuZG9ja0JnKTtcblxuICAgIHRoaXMuZGVzaWduZXJJbWcgPSB0aGlzLnNjZW5lLmFkZC5pbWFnZSg0NCwgMzgsICdkZXNpZ25lcicpLnNldFNjYWxlKDAuMjgpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudGlwVGV4dCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCg4NCwgMzgsICdEcmFnIGhhbmRsZXMgdG8gc2N1bHB0IHlvdXIgY29hc3RlciEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzQ1MWEwMycsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAyMjAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmJvdHRvbURvY2suYWRkKFt0aGlzLmRlc2lnbmVySW1nLCB0aGlzLnRpcFRleHRdKTtcblxuICAgIGNvbnN0IHBpZWNlczogUGllY2VUeXBlW10gPSBbJ2hpbGwnLCAnZGlwJywgJ2xvb3AnLCAnZG91YmxlX2RpcCcsICdzdGVlcF9kcm9wJ107XG4gICAgZm9yIChjb25zdCBwIG9mIHBpZWNlcykge1xuICAgICAgY29uc3QgaW5mbyA9IFBJRUNFX0xBQkVMU1twXTtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuY3JlYXRlUGlsbEJ1dHRvbihcbiAgICAgICAgMCxcbiAgICAgICAgMzgsXG4gICAgICAgIDc0LFxuICAgICAgICA0NixcbiAgICAgICAgaW5mby5zaG9ydCxcbiAgICAgICAgaW5mby5jb2xvcixcbiAgICAgICAgKCkgPT4gdGhpcy5jYi5vbkFkZFBpZWNlKHApLFxuICAgICAgICAxNSxcbiAgICAgICAgJysgQWRkJ1xuICAgICAgKTtcbiAgICAgIHRoaXMucGllY2VCdXR0b25zLnNldChwLCBidG4pO1xuICAgICAgdGhpcy5ib3R0b21Eb2NrLmFkZChidG4uY29udGFpbmVyKTtcbiAgICB9XG5cbiAgICB0aGlzLmRlbGV0ZU5vZGVCdG4gPSB0aGlzLmNyZWF0ZVBpbGxCdXR0b24oMCwgMzgsIDQ2LCA0NiwgJ1x1MjcxNScsIDB4ZGMyNjI2LCAoKSA9PiB0aGlzLmNiLm9uRGVsZXRlU2VsZWN0ZWROb2RlKCksIDIwKTtcbiAgICB0aGlzLmxvb3BNaW51c0J0biA9IHRoaXMuY3JlYXRlUGlsbEJ1dHRvbigwLCAzOCwgNDIsIDQ2LCAnUi0nLCAweDdjM2FlZCwgKCkgPT4gdGhpcy5jYi5vbkFkanVzdExvb3BSYWRpdXMoLTEyKSwgMTYpO1xuICAgIHRoaXMubG9vcFBsdXNCdG4gPSB0aGlzLmNyZWF0ZVBpbGxCdXR0b24oMCwgMzgsIDQyLCA0NiwgJ1IrJywgMHg3YzNhZWQsICgpID0+IHRoaXMuY2Iub25BZGp1c3RMb29wUmFkaXVzKDEyKSwgMTYpO1xuXG4gICAgdGhpcy5yZXNldEJ0biA9IHRoaXMuY3JlYXRlUGlsbEJ1dHRvbigwLCAzOCwgNzYsIDQ2LCAnUkVTRVQnLCAweDY0NzQ4YiwgKCkgPT4gdGhpcy5jYi5vblJlc2V0VHJhY2soKSwgMTYpO1xuICAgIHRoaXMucmlkZUJ0biA9IHRoaXMuY3JlYXRlUGlsbEJ1dHRvbigwLCAzOCwgMTM0LCA1MCwgJ1RFU1QgUklERSBcdTI1QjYnLCAweDE2YTM0YSwgKCkgPT4gdGhpcy5jYi5vblRvZ2dsZVJpZGUoKSwgMTkpO1xuXG4gICAgdGhpcy5ib3R0b21Eb2NrLmFkZChbXG4gICAgICB0aGlzLmRlbGV0ZU5vZGVCdG4uY29udGFpbmVyLFxuICAgICAgdGhpcy5sb29wTWludXNCdG4uY29udGFpbmVyLFxuICAgICAgdGhpcy5sb29wUGx1c0J0bi5jb250YWluZXIsXG4gICAgICB0aGlzLnJlc2V0QnRuLmNvbnRhaW5lcixcbiAgICAgIHRoaXMucmlkZUJ0bi5jb250YWluZXIsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNzIwLCAweDBmMTcyYSwgMC41NSlcbiAgICAgIC5zZXRPcmlnaW4oMClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIHRoaXMubW9kYWxDYXJkID0gdGhpcy5zY2VuZS5hZGQuY29udGFpbmVyKDY0MCwgMzQwKTtcbiAgICB0aGlzLm1vZGFsQ2FyZEJnID0gdGhpcy5zY2VuZS5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMubW9kYWxUaXRsZSA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAtMTA4LCAnUklERSBDT01QTEVURSEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBjb2xvcjogJyNiNDUzMDknLFxuICAgICAgICBzdHJva2U6ICcjZmZmYmViJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubW9kYWxTdGFycyA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAtNjQsICdcdTI2MDVcdTI2MDVcdTI2MDUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBjb2xvcjogJyNmNTllMGInLFxuICAgICAgICBzdHJva2U6ICcjNzgzNTBmJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMubW9kYWxCb2R5ID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIC04LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyM0NTFhMDMnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiA0MTAgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm1vZGFsU3RhdHMgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgNDgsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzBmNzY2ZScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5tb2RhbFNlY29uZGFyeUJ0biA9IHRoaXMuY3JlYXRlUGlsbEJ1dHRvbigtOTYsIDEwMiwgMTY0LCA0OCwgJ0VESVQgVFJBQ0snLCAweGY1OWUwYiwgKCkgPT4ge1xuICAgICAgdGhpcy5oaWRlTW9kYWwoKTtcbiAgICAgIHRoaXMuY2Iub25Ub2dnbGVSaWRlKCk7XG4gICAgfSwgMTgpO1xuXG4gICAgdGhpcy5tb2RhbFByaW1hcnlCdG4gPSB0aGlzLmNyZWF0ZVBpbGxCdXR0b24oOTYsIDEwMiwgMTY0LCA0OCwgJ05FWFQgTEVWRUwgXHUyNUI2JywgMHgxNmEzNGEsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZU1vZGFsKCk7XG4gICAgICBpZiAodGhpcy5tb2RhbElzVmljdG9yeSkge1xuICAgICAgICB0aGlzLmNiLm9uTmV4dExldmVsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNiLm9uVG9nZ2xlUmlkZSgpO1xuICAgICAgfVxuICAgIH0sIDE4KTtcblxuICAgIHRoaXMubW9kYWxDYXJkLmFkZChbXG4gICAgICB0aGlzLm1vZGFsQ2FyZEJnLFxuICAgICAgdGhpcy5tb2RhbFRpdGxlLFxuICAgICAgdGhpcy5tb2RhbFN0YXJzLFxuICAgICAgdGhpcy5tb2RhbEJvZHksXG4gICAgICB0aGlzLm1vZGFsU3RhdHMsXG4gICAgICB0aGlzLm1vZGFsU2Vjb25kYXJ5QnRuLmNvbnRhaW5lcixcbiAgICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLmNvbnRhaW5lcixcbiAgICBdKTtcblxuICAgIHRoaXMubW9kYWxSb290LmFkZChbdGhpcy5tb2RhbEJhY2tkcm9wLCB0aGlzLm1vZGFsQ2FyZF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlU2NyZWVuKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVCYWNrZHJvcCA9IHRoaXMuc2NlbmUuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4MGM0YTZlLCAwLjM0KS5zZXRPcmlnaW4oMCk7XG4gICAgdGhpcy50aXRsZUNhcmQgPSB0aGlzLnNjZW5lLmFkZC5jb250YWluZXIoNjQwLCAzNDApO1xuXG4gICAgY29uc3QgY2FyZEJnID0gdGhpcy5zY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjYXJkQmcuZmlsbFN0eWxlKDB4ZmZmYmViLCAwLjk1KTtcbiAgICBjYXJkQmcuZmlsbFJvdW5kZWRSZWN0KC0yOTAsIC0xNTUsIDU4MCwgMzEwLCAyNik7XG4gICAgY2FyZEJnLmxpbmVTdHlsZSg1LCAweDlhMzQxMiwgMSk7XG4gICAgY2FyZEJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yOTAsIC0xNTUsIDU4MCwgMzEwLCAyNik7XG5cbiAgICAvLyBGZXN0aXZlIHJlZCBhd25pbmcgcmliYm9uIG9uIHRvcFxuICAgIGNhcmRCZy5maWxsU3R5bGUoMHhkYzI2MjYsIDEpO1xuICAgIGNhcmRCZy5maWxsUm91bmRlZFJlY3QoLTI2MCwgLTE3MiwgNTIwLCA0NCwgMTYpO1xuICAgIGNhcmRCZy5saW5lU3R5bGUoNCwgMHg3YzJkMTIsIDEpO1xuICAgIGNhcmRCZy5zdHJva2VSb3VuZGVkUmVjdCgtMjYwLCAtMTcyLCA1MjAsIDQ0LCAxNik7XG5cbiAgICBjb25zdCByaWJib25UZXh0ID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNTAsICdQUkVISVNUT1JJQyBQSFlTSUNTIFBBUksnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICBzdHJva2U6ICcjN2MyZDEyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IG1haW5UaXRsZSA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCg0NiwgLTc4LCAnQ09BU1RFUiBFTkVSR1lcXG5CVUlMREVSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0MnB4JyxcbiAgICAgICAgY29sb3I6ICcjZWE1ODBjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzQzMTQwNycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogMixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBmb3JtdWxhQmFkZ2UgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoNDYsIDgsICdQRSA9IG1naCAgIFx1MjFDNCAgIEtFID0gXHUwMEJEbXZcdTAwQjInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIxcHgnLFxuICAgICAgICBjb2xvcjogJyMwMjg0YzcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGRlc2MgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoNDYsIDQ2LCAnU2N1bHB0IHRocmlsbGluZyBoaWxscyAmIGxvb3BzISBDYXRjaCBmcmllbmRseSBEaW5vXFxuUm9hciBib29zdHMgYW5kIGNhcnJ5IHJpZGVycyBzbW9vdGhseSB0byB0aGUgc3RhdGlvbi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzQ1MWEwMycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBkZXNpZ25lckhlcm8gPSB0aGlzLnNjZW5lLmFkZC5pbWFnZSgtMTk4LCAyMiwgJ2Rlc2lnbmVyJykuc2V0U2NhbGUoMC43Nikuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnRpdGxlUGxheUJ0biA9IHRoaXMuY3JlYXRlUGlsbEJ1dHRvbig0NiwgMTEwLCAyMjAsIDU2LCAnU1RBUlQgQlVJTERJTkcgXHUyNUI2JywgMHgxNmEzNGEsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25TdGFydEdhbWUoKTtcbiAgICB9LCAyMik7XG5cbiAgICB0aGlzLnRpdGxlQ2FyZC5hZGQoW2NhcmRCZywgcmliYm9uVGV4dCwgZGVzaWduZXJIZXJvLCBtYWluVGl0bGUsIGZvcm11bGFCYWRnZSwgZGVzYywgdGhpcy50aXRsZVBsYXlCdG4uY29udGFpbmVyXSk7XG4gICAgdGhpcy50aXRsZVJvb3QuYWRkKFt0aGlzLnRpdGxlQmFja2Ryb3AsIHRoaXMudGl0bGVDYXJkXSk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlUm9vdC5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMuaHVkUm9vdC5zZXRWaXNpYmxlKCF2aXNpYmxlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0bi5sYWJlbC5zZXRUZXh0KG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJyk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlTGV2ZWxJbmZvKGxldmVsOiBMZXZlbENvbmZpZywgYmVzdFN0YXJzOiBudW1iZXIsIGJlc3RTY29yZTogbnVtYmVyLCB1bmxvY2tlZExldmVsOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsTmFtZVRleHQuc2V0VGV4dChsZXZlbC5uYW1lKTtcbiAgICBjb25zdCBzID0gJ1x1MjYwNScucmVwZWF0KGJlc3RTdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoTWF0aC5tYXgoMCwgMyAtIGJlc3RTdGFycykpO1xuICAgIHRoaXMuc3RhcnNUZXh0LnNldFRleHQocyk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgQmVzdDogJHtiZXN0U2NvcmV9YCk7XG5cbiAgICB0aGlzLnByZXZMdmxCdG4uZGlzYWJsZWQgPSBsZXZlbC5pZCA8PSAxO1xuICAgIHRoaXMubmV4dEx2bEJ0bi5kaXNhYmxlZCA9IGxldmVsLmlkID49IE1hdGgubWluKExFVkVMUy5sZW5ndGgsIHVubG9ja2VkTGV2ZWwpO1xuICAgIHRoaXMuZHJhd0J1dHRvbkJnKHRoaXMucHJldkx2bEJ0biwgdGhpcy5wcmV2THZsQnRuLmRpc2FibGVkID8gMHg5NGEzYjggOiB0aGlzLnByZXZMdmxCdG4uYmFzZUNvbG9yLCBmYWxzZSk7XG4gICAgdGhpcy5kcmF3QnV0dG9uQmcodGhpcy5uZXh0THZsQnRuLCB0aGlzLm5leHRMdmxCdG4uZGlzYWJsZWQgPyAweDk0YTNiOCA6IHRoaXMubmV4dEx2bEJ0bi5iYXNlQ29sb3IsIGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRVbmxvY2tlZFBpZWNlcyhwaWVjZXM6IFBpZWNlVHlwZVtdKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tlZFBpZWNlcyA9IHBpZWNlcztcbiAgICBmb3IgKGNvbnN0IFtwaWVjZSwgYnRuXSBvZiB0aGlzLnBpZWNlQnV0dG9ucy5lbnRyaWVzKCkpIHtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gcGllY2VzLmluY2x1ZGVzKHBpZWNlKTtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9ICF1bmxvY2tlZCB8fCB0aGlzLmN1cnJlbnRNb2RlICE9PSAnZWRpdCc7XG4gICAgICBpZiAoYnRuLnN1YkxhYmVsKSB7XG4gICAgICAgIGJ0bi5zdWJMYWJlbC5zZXRUZXh0KHVubG9ja2VkID8gJysgQWRkJyA6ICdcdUQ4M0RcdUREMTIgTG9jaycpO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmF3QnV0dG9uQmcoYnRuLCB1bmxvY2tlZCA/IGJ0bi5iYXNlQ29sb3IgOiAweDY0NzQ4YiwgZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNb2RlKG1vZGU6IFBsYXlNb2RlLCB0aXBPdmVycmlkZT86IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudE1vZGUgPSBtb2RlO1xuICAgIGlmIChtb2RlID09PSAnZWRpdCcpIHtcbiAgICAgIHRoaXMucmlkZUJ0bi5sYWJlbC5zZXRUZXh0KCdURVNUIFJJREUgXHUyNUI2Jyk7XG4gICAgICB0aGlzLnJpZGVCdG4uYmFzZUNvbG9yID0gMHgxNmEzNGE7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucmlkZUJ0bi5sYWJlbC5zZXRUZXh0KCdFRElUIFRSQUNLIFx1MjcwRScpO1xuICAgICAgdGhpcy5yaWRlQnRuLmJhc2VDb2xvciA9IDB4ZWE1ODBjO1xuICAgIH1cbiAgICB0aGlzLmRyYXdCdXR0b25CZyh0aGlzLnJpZGVCdG4sIHRoaXMucmlkZUJ0bi5iYXNlQ29sb3IsIGZhbHNlKTtcbiAgICB0aGlzLnNldFVubG9ja2VkUGllY2VzKHRoaXMudW5sb2NrZWRQaWVjZXMpO1xuICAgIGlmICh0aXBPdmVycmlkZSkge1xuICAgICAgdGhpcy50aXBUZXh0LnNldFRleHQodGlwT3ZlcnJpZGUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRUaXAodGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50aXBUZXh0LnNldFRleHQodGV4dCk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2VsZWN0ZWROb2RlQ29udHJvbHMoY2FuRGVsZXRlOiBib29sZWFuLCBpc0xvb3A6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzaG93RWRpdCA9IHRoaXMuY3VycmVudE1vZGUgPT09ICdlZGl0JztcbiAgICB0aGlzLmRlbGV0ZU5vZGVCdG4uY29udGFpbmVyLnNldFZpc2libGUoc2hvd0VkaXQgJiYgY2FuRGVsZXRlKTtcbiAgICB0aGlzLmxvb3BNaW51c0J0bi5jb250YWluZXIuc2V0VmlzaWJsZShzaG93RWRpdCAmJiBpc0xvb3ApO1xuICAgIHRoaXMubG9vcFBsdXNCdG4uY29udGFpbmVyLnNldFZpc2libGUoc2hvd0VkaXQgJiYgaXNMb29wKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVFbmVyZ3koc25hcDogRW5lcmd5U25hcHNob3QsIGRpbm9GbGFzaEFscGhhID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IG1heEUgPSBNYXRoLm1heCgxLCBzbmFwLm1heEJhcktKKTtcbiAgICBjb25zdCB3ID0gdGhpcy5lbmVyZ3lCYXJXaWR0aDtcblxuICAgIGNvbnN0IHBlVyA9IE1hdGgubWluKHcsIChzbmFwLnBlS0ogLyBtYXhFKSAqIHcpO1xuICAgIGNvbnN0IGtlVyA9IE1hdGgubWluKHcsIChzbmFwLmtlS0ogLyBtYXhFKSAqIHcpO1xuICAgIGNvbnN0IHRoVyA9IE1hdGgubWluKHcsIChzbmFwLnRoZXJtYWxLSiAvIG1heEUpICogdyk7XG5cbiAgICB0aGlzLnBlRmlsbC5jbGVhcigpO1xuICAgIHRoaXMucGVGaWxsLmZpbGxTdHlsZSgweDM4YmRmOCwgMSk7XG4gICAgaWYgKHBlVyA+IDEpIHRoaXMucGVGaWxsLmZpbGxSb3VuZGVkUmVjdCg4OCwgMzEsIHBlVywgMTMsIDUpO1xuXG4gICAgdGhpcy5rZUZpbGwuY2xlYXIoKTtcbiAgICB0aGlzLmtlRmlsbC5maWxsU3R5bGUoMHhmYmJmMjQsIDEpO1xuICAgIGlmIChrZVcgPiAxKSB0aGlzLmtlRmlsbC5maWxsUm91bmRlZFJlY3QoODgsIDUxLCBrZVcsIDEzLCA1KTtcblxuICAgIHRoaXMudGhGaWxsLmNsZWFyKCk7XG4gICAgdGhpcy50aEZpbGwuZmlsbFN0eWxlKDB4ZmI3MTg1LCAxKTtcbiAgICBpZiAodGhXID4gMSkgdGhpcy50aEZpbGwuZmlsbFJvdW5kZWRSZWN0KDg4LCA3MSwgdGhXLCAxMywgNSk7XG5cbiAgICAvLyBTdGFja2VkIGNvbnNlcnZhdGlvbiBiYXIgKFBFICsgS0UgKyBUaGVybWFsKVxuICAgIHRoaXMudG90YWxGaWxsLmNsZWFyKCk7XG4gICAgbGV0IGN1clggPSA4ODtcbiAgICBjb25zdCB0b3RTY2FsZSA9IE1hdGgubWluKDEsIHcgLyBNYXRoLm1heCgxLCBwZVcgKyBrZVcgKyB0aFcpKTtcbiAgICBjb25zdCBzUGUgPSBwZVcgKiB0b3RTY2FsZTtcbiAgICBjb25zdCBzS2UgPSBrZVcgKiB0b3RTY2FsZTtcbiAgICBjb25zdCBzVGggPSB0aFcgKiB0b3RTY2FsZTtcbiAgICBpZiAoc1BlID4gMC41KSB7XG4gICAgICB0aGlzLnRvdGFsRmlsbC5maWxsU3R5bGUoMHgzOGJkZjgsIDEpO1xuICAgICAgdGhpcy50b3RhbEZpbGwuZmlsbFJlY3QoY3VyWCwgOTEsIHNQZSwgOCk7XG4gICAgICBjdXJYICs9IHNQZTtcbiAgICB9XG4gICAgaWYgKHNLZSA+IDAuNSkge1xuICAgICAgdGhpcy50b3RhbEZpbGwuZmlsbFN0eWxlKDB4ZmJiZjI0LCAxKTtcbiAgICAgIHRoaXMudG90YWxGaWxsLmZpbGxSZWN0KGN1clgsIDkxLCBzS2UsIDgpO1xuICAgICAgY3VyWCArPSBzS2U7XG4gICAgfVxuICAgIGlmIChzVGggPiAwLjUpIHtcbiAgICAgIHRoaXMudG90YWxGaWxsLmZpbGxTdHlsZSgweGZiNzE4NSwgMSk7XG4gICAgICB0aGlzLnRvdGFsRmlsbC5maWxsUmVjdChjdXJYLCA5MSwgc1RoLCA4KTtcbiAgICB9XG5cbiAgICB0aGlzLnBlVmFsVGV4dC5zZXRUZXh0KGAke01hdGgucm91bmQoc25hcC5wZUtKKX0ga0pgKTtcbiAgICB0aGlzLmtlVmFsVGV4dC5zZXRUZXh0KGAke01hdGgucm91bmQoc25hcC5rZUtKKX0ga0pgKTtcbiAgICB0aGlzLnRoVmFsVGV4dC5zZXRUZXh0KGAke01hdGgucm91bmQoc25hcC50aGVybWFsS0opfSBrSmApO1xuICAgIHRoaXMuc3BlZWRUZXh0LnNldFRleHQoYFNwZWVkOiAke01hdGguYWJzKHNuYXAuc3BlZWRNcykudG9GaXhlZCgxKX0gbS9zYCk7XG4gICAgdGhpcy5oZWlnaHRUZXh0LnNldFRleHQoYEhlaWdodDogJHtzbmFwLmhlaWdodE0udG9GaXhlZCgxKX0gbWApO1xuXG4gICAgaWYgKGRpbm9GbGFzaEFscGhhID4gMC4wNSkge1xuICAgICAgdGhpcy5kaW5vQmFkZ2VUZXh0LnNldFRleHQoJ1x1RDgzRVx1REQ5NSArRElOTyBCT09TVCEnKTtcbiAgICAgIHRoaXMuZGlub0JhZGdlVGV4dC5zZXRBbHBoYShNYXRoLm1pbigxLCBkaW5vRmxhc2hBbHBoYSkpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmRpbm9CYWRnZVRleHQuc2V0VGV4dCgnJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dTdGFsbE1vZGFsKHJlYXNvbjogc3RyaW5nLCBzbmFwOiBFbmVyZ3lTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxJc1ZpY3RvcnkgPSBmYWxzZTtcbiAgICB0aGlzLmRyYXdNb2RhbEJnKDB4ZmZmMWYyLCAweGUxMWQ0OCk7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnNldFRleHQoJ1dIT0EhIFRSQUlOIFNUQUxMRUQhJyk7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnNldENvbG9yKCcjYmUxMjNjJyk7XG4gICAgdGhpcy5tb2RhbFN0YXJzLnNldFRleHQoJ1x1RDgzRFx1RENBOCBcdUQ4M0RcdURDQUIgXHVEODNEXHVEQ0E4Jyk7XG4gICAgdGhpcy5tb2RhbEJvZHkuc2V0VGV4dChyZWFzb24pO1xuICAgIHRoaXMubW9kYWxTdGF0cy5zZXRUZXh0KFxuICAgICAgYFRoZXJtYWwgRnJpY3Rpb24gTG9zczogJHtNYXRoLnJvdW5kKHNuYXAudGhlcm1hbEtKKX0ga0ogICBcdTIwMjIgICBQZWFrIEhlaWdodDogJHtzbmFwLmhlaWdodE0udG9GaXhlZCgxKX0gbWBcbiAgICApO1xuICAgIHRoaXMubW9kYWxTZWNvbmRhcnlCdG4ubGFiZWwuc2V0VGV4dCgnRURJVCBUUkFDSycpO1xuICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLmxhYmVsLnNldFRleHQoJ0ZJWCAmIFJFVFJZJyk7XG4gICAgdGhpcy5tb2RhbFByaW1hcnlCdG4uYmFzZUNvbG9yID0gMHhlYTU4MGM7XG4gICAgdGhpcy5kcmF3QnV0dG9uQmcodGhpcy5tb2RhbFByaW1hcnlCdG4sIDB4ZWE1ODBjLCBmYWxzZSk7XG4gICAgdGhpcy5tb2RhbFJvb3Quc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VmljdG9yeU1vZGFsKFxuICAgIHRocmlsbDogbnVtYmVyLFxuICAgIHN0YXJzOiBudW1iZXIsXG4gICAgcGVha1NwZWVkOiBudW1iZXIsXG4gICAgdGhlcm1hbEtKOiBudW1iZXIsXG4gICAgdW5sb2NrZWRQaWVjZT86IFBpZWNlVHlwZSxcbiAgICBoYXNOZXh0TGV2ZWwgPSB0cnVlXG4gICk6IHZvaWQge1xuICAgIHRoaXMubW9kYWxJc1ZpY3RvcnkgPSB0cnVlO1xuICAgIHRoaXMuZHJhd01vZGFsQmcoMHhmZmZiZWIsIDB4ZDk3NzA2KTtcbiAgICB0aGlzLm1vZGFsVGl0bGUuc2V0VGV4dCgnUklERSBDT01QTEVURSEnKTtcbiAgICB0aGlzLm1vZGFsVGl0bGUuc2V0Q29sb3IoJyNiNDUzMDknKTtcbiAgICB0aGlzLm1vZGFsU3RhcnMuc2V0VGV4dCgnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KE1hdGgubWF4KDAsIDMgLSBzdGFycykpKTtcblxuICAgIGNvbnN0IHVubG9ja0xpbmUgPSB1bmxvY2tlZFBpZWNlXG4gICAgICA/IGBcXG5cdUQ4M0NcdURGODkgVU5MT0NLRUQgTkVXIFBJRUNFOiAke1BJRUNFX0xBQkVMU1t1bmxvY2tlZFBpZWNlXS5sYWJlbC50b1VwcGVyQ2FzZSgpfSFgXG4gICAgICA6ICdcXG5TbW9vdGggQ29uc2VydmF0aW9uIG9mIEVuZXJneSBhbGwgdGhlIHdheSB0byB0aGUgc3RhdGlvbiEnO1xuICAgIHRoaXMubW9kYWxCb2R5LnNldFRleHQoYFRocmlsbCBTY29yZTogJHt0aHJpbGx9JHt1bmxvY2tMaW5lfWApO1xuICAgIHRoaXMubW9kYWxTdGF0cy5zZXRUZXh0KGBQZWFrIFNwZWVkOiAke3BlYWtTcGVlZC50b0ZpeGVkKDEpfSBtL3MgICBcdTIwMjIgICBGcmljdGlvbiBMb3NzOiAke01hdGgucm91bmQodGhlcm1hbEtKKX0ga0pgKTtcblxuICAgIHRoaXMubW9kYWxTZWNvbmRhcnlCdG4ubGFiZWwuc2V0VGV4dCgnRURJVCBUUkFDSycpO1xuICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLmxhYmVsLnNldFRleHQoaGFzTmV4dExldmVsID8gJ05FWFQgTEVWRUwgXHUyNUI2JyA6ICdQTEFZIEFHQUlOIFx1MjVCNicpO1xuICAgIHRoaXMubW9kYWxQcmltYXJ5QnRuLmJhc2VDb2xvciA9IDB4MTZhMzRhO1xuICAgIHRoaXMuZHJhd0J1dHRvbkJnKHRoaXMubW9kYWxQcmltYXJ5QnRuLCAweDE2YTM0YSwgZmFsc2UpO1xuICAgIHRoaXMubW9kYWxSb290LnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNb2RhbEJnKGZpbGw6IG51bWJlciwgc3Ryb2tlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ2FyZEJnLmNsZWFyKCk7XG4gICAgdGhpcy5tb2RhbENhcmRCZy5maWxsU3R5bGUoZmlsbCwgMC45Nyk7XG4gICAgdGhpcy5tb2RhbENhcmRCZy5maWxsUm91bmRlZFJlY3QoLTI0NSwgLTE0MiwgNDkwLCAyODYsIDIyKTtcbiAgICB0aGlzLm1vZGFsQ2FyZEJnLmxpbmVTdHlsZSg1LCBzdHJva2UsIDEpO1xuICAgIHRoaXMubW9kYWxDYXJkQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTI0NSwgLTE0MiwgNDkwLCAyODYsIDIyKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFJvb3Quc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICAvKipcbiAgICogUmVmbG93cyBhbGwgSFVEIGVsZW1lbnRzIGNsZWFubHkgYWNyb3NzIGRlc2t0b3AgKDEyODB4NzIwKSwgZWRpdG9yIHBhbmUgKH44MjBweCksXG4gICAqIGFuZCBtb2JpbGUgbGFuZHNjYXBlICg4NDR4MzkwKSB3aXRob3V0IGNsaXBwaW5nIG9yIG92ZXJsYXBwaW5nLlxuICAgKi9cbiAgcHVibGljIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaXNDb21wYWN0ID0gd2lkdGggPCA5MjAgfHwgaGVpZ2h0IDwgNDgwO1xuICAgIGNvbnN0IHBhZFggPSB0aGlzLmlzQ29tcGFjdCA/IDEyIDogMTY7XG4gICAgY29uc3QgcGFkVG9wID0gdGhpcy5pc0NvbXBhY3QgPyAxMCA6IDE0O1xuICAgIC8vIExlYXZlIGJyZWF0aGluZyByb29tIG9uIHRvcC1sZWZ0IGZvciBtb2JpbGUgaG9zdCBQbGF5IG1lbnVcbiAgICBjb25zdCB0b3BMZWZ0U2FmZVggPSB0aGlzLmlzQ29tcGFjdCA/IDU2IDogMTY7XG5cbiAgICBjb25zdCB0b3BTY2FsZSA9IHRoaXMuaXNDb21wYWN0ID8gTWF0aC5taW4oMC44NCwgKHdpZHRoIC0gODApIC8gNjgwKSA6IDE7XG4gICAgdGhpcy50b3BMZWZ0UGFuZWwuc2V0UG9zaXRpb24odG9wTGVmdFNhZmVYLCBwYWRUb3ApLnNldFNjYWxlKHRvcFNjYWxlKTtcblxuICAgIGNvbnN0IGVuZXJneVNjYWxlID0gdGhpcy5pc0NvbXBhY3QgPyBNYXRoLm1pbigwLjgyLCAod2lkdGggLSA4MCkgLyA2ODApIDogMTtcbiAgICB0aGlzLmVuZXJneVBhbmVsLnNldFBvc2l0aW9uKHdpZHRoIC0gcGFkWCAtIDMxMCAqIGVuZXJneVNjYWxlLCBwYWRUb3ApLnNldFNjYWxlKGVuZXJneVNjYWxlKTtcblxuICAgIC8vIEJvdHRvbSBkb2NrIHJlc3BvbnNpdmUgbGF5b3V0XG4gICAgY29uc3QgZG9ja0ggPSB0aGlzLmlzQ29tcGFjdCA/IDY0IDogNzY7XG4gICAgY29uc3QgZG9ja1kgPSBoZWlnaHQgLSBkb2NrSCAtICh0aGlzLmlzQ29tcGFjdCA/IDggOiAxMik7XG4gICAgY29uc3QgZG9ja1cgPSBNYXRoLm1pbih3aWR0aCAtIHBhZFggKiAyLCAxMTgwKTtcbiAgICBjb25zdCBkb2NrWCA9ICh3aWR0aCAtIGRvY2tXKSAvIDI7XG5cbiAgICB0aGlzLmJvdHRvbURvY2suc2V0UG9zaXRpb24oZG9ja1gsIGRvY2tZKTtcbiAgICB0aGlzLmRvY2tCZy5jbGVhcigpO1xuICAgIHRoaXMuZG9ja0JnLmZpbGxTdHlsZSgweGZmZmJlYiwgMC45NCk7XG4gICAgdGhpcy5kb2NrQmcuZmlsbFJvdW5kZWRSZWN0KDAsIDAsIGRvY2tXLCBkb2NrSCwgMTgpO1xuICAgIHRoaXMuZG9ja0JnLmxpbmVTdHlsZSgzLCAweDc4MzUwZiwgMSk7XG4gICAgdGhpcy5kb2NrQmcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgMCwgZG9ja1csIGRvY2tILCAxOCk7XG5cbiAgICBjb25zdCBjeSA9IGRvY2tIIC8gMjtcbiAgICBjb25zdCBzaG93VGlwID0gZG9ja1cgPj0gODgwO1xuICAgIHRoaXMuZGVzaWduZXJJbWcuc2V0VmlzaWJsZShkb2NrVyA+PSA3MjApLnNldFBvc2l0aW9uKDM4LCBjeSkuc2V0U2NhbGUodGhpcy5pc0NvbXBhY3QgPyAwLjIyIDogMC4yNyk7XG5cbiAgICAvLyBSaWdodCBzaWRlIGFjdGlvbiBidXR0b25zXG4gICAgY29uc3QgYnRuU2NhbGUgPSB0aGlzLmlzQ29tcGFjdCA/IDAuODQgOiAxO1xuICAgIGNvbnN0IHJpZGVYID0gZG9ja1cgLSA3NiAqIGJ0blNjYWxlO1xuICAgIGNvbnN0IHJlc2V0WCA9IHJpZGVYIC0gMTE0ICogYnRuU2NhbGU7XG4gICAgdGhpcy5yaWRlQnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihyaWRlWCwgY3kpLnNldFNjYWxlKGJ0blNjYWxlKTtcbiAgICB0aGlzLnJlc2V0QnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihyZXNldFgsIGN5KS5zZXRTY2FsZShidG5TY2FsZSk7XG5cbiAgICAvLyBQaWVjZSBidXR0b25zIGluIGNlbnRlci1sZWZ0XG4gICAgY29uc3QgcGllY2VzOiBQaWVjZVR5cGVbXSA9IFsnaGlsbCcsICdkaXAnLCAnbG9vcCcsICdkb3VibGVfZGlwJywgJ3N0ZWVwX2Ryb3AnXTtcbiAgICBjb25zdCBwaWVjZVN0YXJ0WCA9IHNob3dUaXAgPyAzMzIgOiBkb2NrVyA+PSA3MjAgPyAxMDUgOiA0NjtcbiAgICB0aGlzLnRpcFRleHRcbiAgICAgIC5zZXRWaXNpYmxlKHNob3dUaXApXG4gICAgICAuc2V0UG9zaXRpb24oNzQsIGN5KVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoTWF0aC5tYXgoMTIwLCBwaWVjZVN0YXJ0WCAtIDExNikpO1xuICAgIGNvbnN0IGF2YWlsVyA9IHJlc2V0WCAtIDU0ICogYnRuU2NhbGUgLSBwaWVjZVN0YXJ0WDtcbiAgICBjb25zdCBwaWVjZUdhcCA9IE1hdGgubWluKDgyICogYnRuU2NhbGUsIE1hdGgubWF4KDU0ICogYnRuU2NhbGUsIGF2YWlsVyAvIChwaWVjZXMubGVuZ3RoICsgMS40KSkpO1xuICAgIGNvbnN0IHBTY2FsZSA9IE1hdGgubWluKGJ0blNjYWxlLCBwaWVjZUdhcCAvIDc4KTtcblxuICAgIHBpZWNlcy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMucGllY2VCdXR0b25zLmdldChwKTtcbiAgICAgIGlmIChidG4pIHtcbiAgICAgICAgYnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihwaWVjZVN0YXJ0WCArIGlkeCAqIHBpZWNlR2FwLCBjeSkuc2V0U2NhbGUocFNjYWxlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGVkaXRUb29sc1ggPSBwaWVjZVN0YXJ0WCArIHBpZWNlcy5sZW5ndGggKiBwaWVjZUdhcCArIDEyICogcFNjYWxlO1xuICAgIHRoaXMuZGVsZXRlTm9kZUJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24oZWRpdFRvb2xzWCwgY3kpLnNldFNjYWxlKHBTY2FsZSk7XG4gICAgdGhpcy5sb29wTWludXNCdG4uY29udGFpbmVyLnNldFBvc2l0aW9uKGVkaXRUb29sc1ggKyA0NiAqIHBTY2FsZSwgY3kpLnNldFNjYWxlKHBTY2FsZSk7XG4gICAgdGhpcy5sb29wUGx1c0J0bi5jb250YWluZXIuc2V0UG9zaXRpb24oZWRpdFRvb2xzWCArIDkyICogcFNjYWxlLCBjeSkuc2V0U2NhbGUocFNjYWxlKTtcblxuICAgIC8vIFRpdGxlICYgTW9kYWwgY2VudGVyaW5nICsgc2NhbGluZyBmb3IgY29tcGFjdCB2aWV3cG9ydHNcbiAgICB0aGlzLnRpdGxlQmFja2Ryb3Auc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KTtcbiAgICBjb25zdCB0aXRsZVNjYWxlID0gTWF0aC5taW4oMSwgKHdpZHRoIC0gMzIpIC8gNjIwLCAoaGVpZ2h0IC0gMjgpIC8gMzYwKTtcbiAgICB0aGlzLnRpdGxlQ2FyZC5zZXRQb3NpdGlvbih3aWR0aCAvIDIsIGhlaWdodCAvIDIpLnNldFNjYWxlKHRpdGxlU2NhbGUpO1xuXG4gICAgdGhpcy5tb2RhbEJhY2tkcm9wLnNldFNpemUod2lkdGgsIGhlaWdodCk7XG4gICAgY29uc3QgbW9kYWxTY2FsZSA9IE1hdGgubWluKDEsICh3aWR0aCAtIDMyKSAvIDUzMCwgKGhlaWdodCAtIDI4KSAvIDMyMCk7XG4gICAgdGhpcy5tb2RhbENhcmQuc2V0UG9zaXRpb24od2lkdGggLyAyLCBoZWlnaHQgLyAyKS5zZXRTY2FsZShtb2RhbFNjYWxlKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQVVBLE9BQUMsV0FBVztBQUVWO0FBU0EsWUFBSUEsZ0JBQWUsV0FBVztBQUM1QixlQUFLLEtBQUs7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QUFDLEdBQUcsYUFDSixPQUFPLFVBQVUsZUFBQUMsUUFBTyxTQUFTLFNBQVMsVUFDMUMsT0FBTyxVQUFVLGVBQUFBLFFBQU8sU0FBUyxTQUFTLFVBQzFDLEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTztBQUNYLGdCQUFVLGVBQWUsWUFBWSxDQUFDO0FBQ3RDLFVBQUksVUFBVTtBQUNaLGNBQU0sSUFBSSxLQUFLLFNBQVM7QUFDeEIsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsT0FBTyxPQUFPO0FBQUEsSUFDZCxRQUFRLE9BQU87QUFBQSxJQUNmLGlCQUFpQjtBQUFBLElBQ2pCLE9BQU87QUFBQSxNQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxJQUMzQjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQSxXQUFXO0FBQUEsTUFDVCxVQUFVLENBQUMsU0FBc0I7QUFDL0IsdUNBQStCLElBQUk7QUFDbkMsY0FBTSxTQUFTLEtBQUs7QUFDcEIsWUFBSSxRQUFRO0FBQ1YsaUJBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsY0FBRSxlQUFlO0FBQUEsVUFDbkIsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsT0FBTyxDQUFDLFdBQVcsU0FBUztBQUFBLEVBQzlCO0FBRUEsTUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTsiLAogICJuYW1lcyI6IFsiSG93bGVyR2xvYmFsIiwgIkhvd2xlciIsICJlIiwgImkiLCAiSG93bCIsICJTb3VuZCIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgInNhbXBsZSIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
