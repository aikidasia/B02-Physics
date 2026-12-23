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

  // ../tmp/pf-build-phaser-shim-ta0gJr/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ta0gJr/phaser-global-shim.cjs"(exports, module) {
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
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("valley_backdrop", "assets/backgrounds/valley_backdrop.png");
      this.load.image("turbine_rotor", "assets/sprites/turbine_rotor.png");
      this.load.image("copper_coil", "assets/sprites/copper_coil.png");
      this.load.image("transformer_unit", "assets/sprites/transformer_unit.png");
      this.load.image("transmission_tower", "assets/sprites/transmission_tower.png");
      this.load.image("floating_log", "assets/sprites/floating_log.png");
      this.load.image("town_village", "assets/sprites/town_village.png");
    }
    create() {
      const startGrid = () => {
        if (this.scene.isActive("BootScene")) {
          this.scene.start("GridScene");
        }
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startGrid, startGrid);
      } else {
        startGrid();
      }
    }
  };

  // src/scenes/GridScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/systems/audio.ts
  var import_howler = __toESM(require_howler());
  var GridAudio = class {
    bgm = null;
    hum = null;
    sfx = /* @__PURE__ */ new Map();
    unlocked = false;
    muted = false;
    bgmStarted = false;
    lastAlarmTime = 0;
    constructor() {
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_grid.mp3"],
        loop: true,
        volume: 0.34,
        preload: true
      });
      this.hum = new import_howler.Howl({
        src: ["assets/audio/sfx_hum.wav"],
        loop: true,
        volume: 0,
        preload: true
      });
      const entries = [
        ["click", "assets/audio/sfx_click.wav", 0.48],
        ["magnet", "assets/audio/sfx_magnet.wav", 0.55],
        ["log_clear", "assets/audio/sfx_log_clear.wav", 0.6],
        ["breaker_trip", "assets/audio/sfx_breaker_trip.wav", 0.65],
        ["breaker_reset", "assets/audio/sfx_breaker_reset.wav", 0.62],
        ["alarm", "assets/audio/sfx_alarm.wav", 0.42],
        ["victory", "assets/audio/sfx_victory.wav", 0.65]
      ];
      for (const [key, src, volume] of entries) {
        this.sfx.set(
          key,
          new import_howler.Howl({
            src: [src],
            volume,
            preload: true
          })
        );
      }
    }
    unlockAndStart() {
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          void import_howler.Howler.ctx.resume();
        }
      } catch {
      }
      if (!this.bgmStarted && this.bgm) {
        this.bgmStarted = true;
        this.bgm.play();
      }
      if (this.hum && !this.hum.playing()) {
        this.hum.play();
      }
    }
    play(key) {
      if (!this.unlocked || this.muted) return;
      if (key === "alarm") {
        const now = performance.now();
        if (now - this.lastAlarmTime < 1400) return;
        this.lastAlarmTime = now;
      }
      const sound = this.sfx.get(key);
      if (sound) {
        sound.play();
      }
    }
    updateTurbineHum(avgRpmNorm, active) {
      if (!this.unlocked || !this.hum) return;
      const targetVol = active && !this.muted ? Math.min(0.22, avgRpmNorm * 0.2) : 0;
      this.hum.volume(targetVol);
      const rate = 0.72 + avgRpmNorm * 0.55;
      this.hum.rate(rate);
    }
    toggleMute() {
      this.muted = !this.muted;
      import_howler.Howler.mute(this.muted);
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
  };

  // src/systems/gridSim.ts
  var STEP_UP_RATIOS = [1, 5, 10, 20, 30];
  var STEP_DOWN_DENOMS = [5, 10, 20, 30, 40];
  var MAGNET_TESLA = {
    0: 0,
    1: 1,
    2: 1.55
  };
  var LINE_RESISTANCE_OHM = 12;
  var SHIFT_DURATION_SEC = 120;
  var GridSimulation = class {
    screen = "title";
    paused = false;
    turbines;
    logs = [];
    breakers;
    stepUpIndex = 1;
    // 5x default
    stepDownIndex = 0;
    // 1/5 default
    telemetry;
    statusBanner = "";
    statusBannerTimer = 0;
    nextLogId = 1;
    logSpawnTimer = 5.5;
    surgeEventTimer = 28;
    efficiencyAccum = 0;
    efficiencySamples = 0;
    callbacks;
    constructor(callbacks = {}) {
      this.callbacks = callbacks;
      this.turbines = this.createInitialTurbines();
      this.breakers = this.createInitialBreakers();
      this.telemetry = this.createInitialTelemetry();
      this.recomputeElectrical(0);
    }
    createInitialTurbines() {
      return [
        {
          id: 0,
          label: "TURBINE A",
          rpm: 300,
          targetRpm: 300,
          angle: 0,
          magnetLevel: 1,
          magneticFieldT: 1,
          fluxRateWbS: 12,
          inducedKv: 12,
          powerMw: 58,
          jammedByLogId: null
        },
        {
          id: 1,
          label: "TURBINE B",
          rpm: 300,
          targetRpm: 300,
          angle: 0.8,
          magnetLevel: 1,
          magneticFieldT: 1,
          fluxRateWbS: 12,
          inducedKv: 12,
          powerMw: 58,
          jammedByLogId: null
        }
      ];
    }
    createInitialBreakers() {
      return {
        gen: { id: "gen", label: "GEN", tripped: false, reason: "", warningProgress: 0 },
        line: { id: "line", label: "LINE", tripped: false, reason: "", warningProgress: 0 },
        town: { id: "town", label: "TOWN", tripped: false, reason: "", warningProgress: 0 }
      };
    }
    createInitialTelemetry() {
      return {
        shiftDuration: SHIFT_DURATION_SEC,
        shiftElapsed: 0,
        shiftRemaining: SHIFT_DURATION_SEC,
        clockText: "18:00",
        demandMw: 48,
        generatedMw: 116,
        lineLossMw: 44.8,
        deliveredMw: 71.2,
        efficiencyPct: 61,
        genVoltageKv: 12,
        lineVoltageKv: 60,
        lineCurrentA: 1933,
        townVoltageKv: 12,
        townVoltageStatus: "ok",
        stepUpRatio: STEP_UP_RATIOS[1],
        stepDownDenom: STEP_DOWN_DENOMS[0],
        stability: 100,
        isDeficit: false,
        heatRatio: 0.65,
        score: 0,
        logsCleared: 0,
        breakersReset: 0,
        avgEfficiencyPct: 0,
        peakDeliveredMw: 0
      };
    }
    resetForNewShift(startPlaying) {
      this.screen = startPlaying ? "playing" : "title";
      this.paused = false;
      this.turbines = this.createInitialTurbines();
      this.breakers = this.createInitialBreakers();
      this.logs = [];
      this.stepUpIndex = 1;
      this.stepDownIndex = 0;
      this.nextLogId = 1;
      this.logSpawnTimer = 5.5;
      this.surgeEventTimer = 30;
      this.efficiencyAccum = 0;
      this.efficiencySamples = 0;
      this.statusBanner = startPlaying ? "EVENING SHIFT STARTED \u2014 STEP UP VOLTAGE TO CUT I\xB2R LINE LOSS" : "";
      this.statusBannerTimer = startPlaying ? 5 : 0;
      this.telemetry = this.createInitialTelemetry();
      this.recomputeElectrical(0);
    }
    sampleDemandCurve(elapsedSec) {
      const t = Math.max(0, Math.min(SHIFT_DURATION_SEC, elapsedSec));
      const norm = t / SHIFT_DURATION_SEC;
      if (norm < 0.18) {
        const k2 = norm / 0.18;
        return 48 + k2 * 20;
      }
      if (norm < 0.5) {
        const k2 = (norm - 0.18) / 0.32;
        return 68 + k2 * 44;
      }
      if (norm < 0.72) {
        const k2 = (norm - 0.5) / 0.22;
        return 112 + Math.sin(k2 * Math.PI * 0.65) * 22;
      }
      const k = (norm - 0.72) / 0.28;
      return 131 - k * 53;
    }
    cycleMagnet(turbineId) {
      const t = this.turbines[turbineId];
      const next = (t.magnetLevel + 1) % 3;
      t.magnetLevel = next;
      t.magneticFieldT = MAGNET_TESLA[next];
      this.recomputeElectrical(0);
      return next;
    }
    adjustStepUp(delta) {
      const next = Math.max(0, Math.min(STEP_UP_RATIOS.length - 1, this.stepUpIndex + delta));
      if (next === this.stepUpIndex) return false;
      this.stepUpIndex = next;
      this.recomputeElectrical(0);
      return true;
    }
    adjustStepDown(delta) {
      const next = Math.max(0, Math.min(STEP_DOWN_DENOMS.length - 1, this.stepDownIndex + delta));
      if (next === this.stepDownIndex) return false;
      this.stepDownIndex = next;
      this.recomputeElectrical(0);
      return true;
    }
    clearLog(logId) {
      const idx = this.logs.findIndex((l) => l.id === logId && !l.cleared);
      if (idx === -1) return false;
      const log = this.logs[idx];
      log.cleared = true;
      const turbine = this.turbines[log.lane];
      if (turbine.jammedByLogId === log.id) {
        turbine.jammedByLogId = null;
        turbine.targetRpm = 300;
      }
      this.logs.splice(idx, 1);
      this.telemetry.logsCleared += 1;
      this.telemetry.score += log.jammed ? 35 : 50;
      return true;
    }
    resetBreaker(id) {
      const b = this.breakers[id];
      if (!b.tripped) return false;
      b.tripped = false;
      b.reason = "";
      b.warningProgress = 0;
      this.telemetry.breakersReset += 1;
      this.telemetry.score += 25;
      this.recomputeElectrical(0);
      return true;
    }
    quickAction() {
      for (const id of ["gen", "line", "town"]) {
        if (this.breakers[id].tripped) {
          this.resetBreaker(id);
          return { kind: "breaker", id };
        }
      }
      const jammed = this.logs.find((l) => l.jammed);
      if (jammed) {
        this.clearLog(jammed.id);
        return { kind: "log", id: jammed.id };
      }
      if (this.logs.length > 0) {
        const nearest = this.logs.reduce((a, b) => a.x > b.x ? a : b);
        this.clearLog(nearest.id);
        return { kind: "log", id: nearest.id };
      }
      return { kind: "none" };
    }
    setBanner(msg, duration = 3.2) {
      this.statusBanner = msg;
      this.statusBannerTimer = duration;
    }
    step(dt) {
      if (this.paused) return;
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      if (this.screen !== "playing") {
        for (const t of this.turbines) {
          t.angle = (t.angle + t.rpm / 60 * Math.PI * 2 * clampedDt * 0.45) % (Math.PI * 2);
        }
        return;
      }
      if (this.statusBannerTimer > 0) {
        this.statusBannerTimer = Math.max(0, this.statusBannerTimer - clampedDt);
        if (this.statusBannerTimer === 0) {
          this.statusBanner = "";
        }
      }
      this.telemetry.shiftElapsed = Math.min(
        SHIFT_DURATION_SEC,
        this.telemetry.shiftElapsed + clampedDt
      );
      this.telemetry.shiftRemaining = Math.max(
        0,
        SHIFT_DURATION_SEC - this.telemetry.shiftElapsed
      );
      const totalMinutes = Math.floor(this.telemetry.shiftElapsed / SHIFT_DURATION_SEC * 240);
      const hh = 18 + Math.floor(totalMinutes / 60);
      const mm = totalMinutes % 60;
      this.telemetry.clockText = `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
      this.telemetry.demandMw = this.sampleDemandCurve(this.telemetry.shiftElapsed);
      this.logSpawnTimer -= clampedDt;
      if (this.logSpawnTimer <= 0 && this.logs.length < 4) {
        const lane = Math.random() < 0.5 ? 0 : 1;
        this.logs.push({
          id: this.nextLogId++,
          lane,
          x: 0.04,
          yOffset: (Math.random() - 0.5) * 14,
          bobPhase: Math.random() * Math.PI * 2,
          jammed: false,
          cleared: false
        });
        const progress = this.telemetry.shiftElapsed / SHIFT_DURATION_SEC;
        this.logSpawnTimer = Math.max(5.5, 10.5 - progress * 3.8) + Math.random() * 2.5;
      }
      for (const log of this.logs) {
        log.bobPhase += clampedDt * 2.8;
        if (!log.jammed) {
          log.x += clampedDt * 0.115;
          if (log.x >= 0.96) {
            log.x = 0.96;
            const turbine = this.turbines[log.lane];
            if (turbine.jammedByLogId === null) {
              log.jammed = true;
              turbine.jammedByLogId = log.id;
              turbine.targetRpm = 0;
              this.setBanner(`INTAKE ${log.lane === 0 ? "A" : "B"} JAMMED! CLICK LOG TO CLEAR`, 3.5);
              this.callbacks.onLogJam?.(log.lane);
            } else {
              log.x = 0.82;
            }
          }
        }
      }
      for (const t of this.turbines) {
        t.targetRpm = t.jammedByLogId !== null ? 0 : 300;
        const accelRate = t.jammedByLogId !== null ? 150 : 195;
        if (t.rpm < t.targetRpm) {
          t.rpm = Math.min(t.targetRpm, t.rpm + accelRate * clampedDt);
        } else if (t.rpm > t.targetRpm) {
          t.rpm = Math.max(t.targetRpm, t.rpm - accelRate * clampedDt);
        }
        t.angle = (t.angle + t.rpm / 60 * Math.PI * 2 * clampedDt * 0.55) % (Math.PI * 2);
      }
      this.recomputeElectrical(clampedDt);
      this.surgeEventTimer -= clampedDt;
      if (this.surgeEventTimer <= 0 && this.telemetry.shiftElapsed > 25 && this.telemetry.shiftElapsed < 105) {
        this.surgeEventTimer = 34 + Math.random() * 14;
        if (!this.breakers.gen.tripped && !this.breakers.line.tripped) {
          const targetId = this.turbines[0].magnetLevel === 2 && this.turbines[1].magnetLevel === 2 ? "gen" : "line";
          this.tripBreaker(targetId, "GRID SURGE");
        }
      }
      const deficit = this.telemetry.demandMw - this.telemetry.deliveredMw;
      this.telemetry.isDeficit = deficit > 1.5;
      if (this.telemetry.isDeficit) {
        const drainRate = 4.5 + Math.min(13.5, deficit / Math.max(40, this.telemetry.demandMw) * 15);
        this.telemetry.stability = Math.max(0, this.telemetry.stability - drainRate * clampedDt);
        if (this.telemetry.stability < 38) {
          this.callbacks.onBlackoutWarning?.();
        }
      } else if (this.telemetry.townVoltageStatus === "ok") {
        this.telemetry.stability = Math.min(100, this.telemetry.stability + 4.8 * clampedDt);
      }
      if (this.telemetry.deliveredMw > 0) {
        const efficiencyBonus = this.telemetry.efficiencyPct / 100;
        this.telemetry.score += this.telemetry.deliveredMw * efficiencyBonus * clampedDt * 0.45;
        this.efficiencyAccum += this.telemetry.efficiencyPct * clampedDt;
        this.efficiencySamples += clampedDt;
        this.telemetry.avgEfficiencyPct = Math.round(
          this.efficiencyAccum / Math.max(0.01, this.efficiencySamples)
        );
        if (this.telemetry.deliveredMw > this.telemetry.peakDeliveredMw) {
          this.telemetry.peakDeliveredMw = Math.round(this.telemetry.deliveredMw);
        }
      }
      if (this.telemetry.stability <= 0) {
        this.screen = "gameover";
        this.setBanner("TOTAL GRID BLACKOUT!", 6);
        this.callbacks.onShiftEnd?.(false);
      } else if (this.telemetry.shiftRemaining <= 0) {
        this.screen = "victory";
        this.telemetry.score += Math.round(this.telemetry.stability * 5);
        this.setBanner("SHIFT COMPLETE \u2014 VALLEY ELECTRIFIED!", 6);
        this.callbacks.onShiftEnd?.(true);
      }
    }
    tripBreaker(id, reason) {
      const b = this.breakers[id];
      if (b.tripped) return;
      b.tripped = true;
      b.reason = reason;
      b.warningProgress = 0;
      this.setBanner(`${b.label} BREAKER TRIPPED (${reason}) \u2014 CLICK TO RESET!`, 4);
      this.callbacks.onBreakerTrip?.(b);
    }
    recomputeElectrical(dt) {
      let totalGenMw = 0;
      let activeVoltageSum = 0;
      let activeUnits = 0;
      for (const t of this.turbines) {
        t.magneticFieldT = MAGNET_TESLA[t.magnetLevel];
        const rpmNorm = t.rpm / 300;
        t.fluxRateWbS = Number((t.magneticFieldT * rpmNorm * 12).toFixed(1));
        t.inducedKv = Number((t.fluxRateWbS * 1).toFixed(1));
        t.powerMw = Number((t.magneticFieldT * rpmNorm * 58).toFixed(1));
        totalGenMw += t.powerMw;
        if (t.inducedKv > 0.2) {
          activeVoltageSum += t.inducedKv;
          activeUnits += 1;
        }
      }
      const genVoltageKv = activeUnits > 0 ? activeVoltageSum / activeUnits : 0;
      const stepUpRatio = STEP_UP_RATIOS[this.stepUpIndex];
      const stepDownDenom = STEP_DOWN_DENOMS[this.stepDownIndex];
      const lineVoltageKv = genVoltageKv * stepUpRatio;
      const townVoltageKv = lineVoltageKv / stepDownDenom;
      let townVoltageStatus = "ok";
      if (genVoltageKv > 0.5) {
        if (townVoltageKv > 16.8) townVoltageStatus = "high";
        else if (townVoltageKv < 7.2) townVoltageStatus = "low";
      }
      let lineCurrentA = 0;
      let lineLossMw = 0;
      if (totalGenMw > 0.1 && lineVoltageKv > 0.5) {
        lineCurrentA = totalGenMw * 1e3 / lineVoltageKv;
        lineLossMw = Math.min(
          totalGenMw * 0.92,
          lineCurrentA * lineCurrentA * LINE_RESISTANCE_OHM / 1e6
        );
      }
      const anyBreakerTripped = this.breakers.gen.tripped || this.breakers.line.tripped || this.breakers.town.tripped;
      const deliveredMw = anyBreakerTripped ? 0 : Math.max(0, totalGenMw - lineLossMw);
      const efficiencyPct = totalGenMw > 0.5 && !anyBreakerTripped ? Math.max(0, Math.min(100, Math.round(deliveredMw / totalGenMw * 100))) : 0;
      if (dt > 0 && this.screen === "playing") {
        if (!this.breakers.line.tripped) {
          if (lineVoltageKv > 430) {
            this.breakers.line.warningProgress += dt / 2.2;
            if (this.breakers.line.warningProgress >= 1) {
              this.tripBreaker("line", "OVER-VOLTAGE");
            }
          } else if (lineLossMw > 46 && !this.breakers.gen.tripped) {
            this.breakers.line.warningProgress += dt / 4.8;
            if (this.breakers.line.warningProgress >= 1) {
              this.tripBreaker("line", "I\xB2R THERMAL");
            }
          } else {
            this.breakers.line.warningProgress = Math.max(
              0,
              this.breakers.line.warningProgress - dt * 0.7
            );
          }
        }
        if (!this.breakers.town.tripped && !this.breakers.gen.tripped && !this.breakers.line.tripped) {
          if (genVoltageKv > 1 && townVoltageKv > 17.5) {
            this.breakers.town.warningProgress += dt / 2.4;
            if (this.breakers.town.warningProgress >= 1) {
              this.tripBreaker("town", "HIGH VOLTS");
            }
          } else if (genVoltageKv > 1 && townVoltageKv < 5.2 && totalGenMw > 30) {
            this.breakers.town.warningProgress += dt / 4.5;
            if (this.breakers.town.warningProgress >= 1) {
              this.tripBreaker("town", "LOW VOLTS");
            }
          } else {
            this.breakers.town.warningProgress = Math.max(
              0,
              this.breakers.town.warningProgress - dt * 0.75
            );
          }
        }
        if (!this.breakers.gen.tripped) {
          this.breakers.gen.warningProgress = Math.max(
            0,
            this.breakers.gen.warningProgress - dt * 0.5
          );
        }
      }
      this.telemetry.generatedMw = totalGenMw;
      this.telemetry.lineLossMw = anyBreakerTripped ? 0 : lineLossMw;
      this.telemetry.deliveredMw = deliveredMw;
      this.telemetry.efficiencyPct = efficiencyPct;
      this.telemetry.genVoltageKv = genVoltageKv;
      this.telemetry.lineVoltageKv = lineVoltageKv;
      this.telemetry.lineCurrentA = anyBreakerTripped ? 0 : lineCurrentA;
      this.telemetry.townVoltageKv = anyBreakerTripped ? 0 : townVoltageKv;
      this.telemetry.townVoltageStatus = townVoltageStatus;
      this.telemetry.stepUpRatio = stepUpRatio;
      this.telemetry.stepDownDenom = stepDownDenom;
      this.telemetry.heatRatio = anyBreakerTripped ? 0 : Math.max(0, Math.min(1, lineLossMw / 42));
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "mountain_surge_grid_progress_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_PROGRESS = {
    bestScore: 0,
    bestEfficiency: 0,
    shiftsCompleted: 0
  };
  function safeLocalGet(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryStore.get(key) ?? null;
    }
  }
  function safeLocalSet(key, value) {
    memoryStore.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
  }
  async function loadProgress() {
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.get) {
        const raw = await Promise.race([
          pfStorage.get(STORAGE_KEY),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (raw && typeof raw === "object") {
          const obj = raw;
          return {
            bestScore: Number(obj.bestScore) || 0,
            bestEfficiency: Number(obj.bestEfficiency) || 0,
            shiftsCompleted: Number(obj.shiftsCompleted) || 0
          };
        }
      }
    } catch {
    }
    const rawLocal = safeLocalGet(STORAGE_KEY);
    if (rawLocal) {
      try {
        const obj = JSON.parse(rawLocal);
        return {
          bestScore: Number(obj.bestScore) || 0,
          bestEfficiency: Number(obj.bestEfficiency) || 0,
          shiftsCompleted: Number(obj.shiftsCompleted) || 0
        };
      } catch {
        return { ...DEFAULT_PROGRESS };
      }
    }
    return { ...DEFAULT_PROGRESS };
  }
  async function saveProgress(progress) {
    const serialized = JSON.stringify(progress);
    safeLocalSet(STORAGE_KEY, serialized);
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.set) {
        await pfStorage.set(STORAGE_KEY, progress);
      }
    } catch {
    }
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia("(pointer: coarse)").matches;
    } catch {
      return false;
    }
  }
  function hapticTap(ms = 12) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/scenes/GridScene.ts
  var WORLD_W = 1400;
  var WORLD_H = 760;
  var TURBINE_POS = [
    { x: 356, y: 342 },
    { x: 356, y: 506 }
  ];
  var STEP_UP_POS = { x: 632, y: 454 };
  var TOWER1_POS = { x: 790, y: 432 };
  var TOWER2_POS = { x: 960, y: 432 };
  var STEP_DOWN_POS = { x: 1104, y: 458 };
  var TOWN_POS = { x: 1286, y: 468 };
  var BREAKER_POS = {
    gen: { x: 514, y: 424 },
    line: { x: 632, y: 326 },
    town: { x: 1104, y: 332 }
  };
  var GridScene = class extends import_phaser2.default.Scene {
    sim;
    audio;
    progress = { bestScore: 0, bestEfficiency: 0, shiftsCompleted: 0 };
    // Backdrop & responsive world root
    backdrop;
    duskOverlay;
    worldRoot;
    // Dynamic world graphics
    damStructureGfx;
    waterGfx;
    fluxGfx;
    powerLineGfx;
    townGlowGfx;
    fxGfx;
    // Sprites
    coilSprites = [];
    rotorSprites = [];
    stepUpSprite;
    stepDownSprite;
    towerSprites = [];
    townSprite;
    // Dynamic logs map
    logVisuals = /* @__PURE__ */ new Map();
    particles = [];
    // In-world controls & labels
    magnetButtons = [];
    turbineReadouts = [];
    breakerButtons;
    stepUpRatioText;
    stepUpVoltText;
    stepDownRatioText;
    stepDownVoltText;
    faradayPlateText;
    lineLossTitleText;
    lineLossValueText;
    lineLossPlateGfx;
    townStatusText;
    // Screen-space Top HUD
    hudRoot;
    hudBgGfx;
    hudDemandText;
    hudDeliveredText;
    hudStabilityLabel;
    hudStabilityBarGfx;
    hudClockText;
    hudShiftSubText;
    hudSparklineGfx;
    hudScoreText;
    hudEffText;
    muteBtn;
    pauseBtn;
    // Status banner
    bannerContainer;
    bannerBg;
    bannerText;
    // Overlays (Title, Pause, Victory / GameOver)
    titleOverlay;
    endOverlay;
    endTitleText;
    endSummaryText;
    endGradeText;
    pauseOverlay;
    // Animation accumulators
    animTime = 0;
    hudLayout = {
      width: 1280,
      height: 720,
      compact: false,
      barHeight: 74,
      stabX: 20,
      stabY: 48,
      stabW: 240,
      sparkX: 520,
      sparkY: 16,
      sparkW: 220,
      sparkH: 46
    };
    constructor() {
      super({ key: "GridScene" });
    }
    create() {
      this.animTime = 0;
      this.particles = [];
      this.logVisuals.clear();
      this.coilSprites = [];
      this.rotorSprites = [];
      this.towerSprites = [];
      this.magnetButtons = [];
      this.turbineReadouts = [];
      this.audio = new GridAudio();
      this.sim = new GridSimulation({
        onBreakerTrip: () => {
          this.audio.play("breaker_trip");
          hapticTap(30);
          this.cameras.main.shake(160, 4e-3);
        },
        onLogJam: (lane) => {
          this.audio.play("alarm");
          hapticTap(20);
          const pos = TURBINE_POS[lane];
          this.spawnBurst(pos.x - 105, pos.y, 8246268, 10);
        },
        onBlackoutWarning: () => {
          this.audio.play("alarm");
        },
        onShiftEnd: (victory) => {
          this.audio.play(victory ? "victory" : "breaker_trip");
          this.handleShiftEnd(victory);
        }
      });
      this.sim.resetForNewShift(false);
      void loadProgress().then((p) => {
        this.progress = p;
      });
      this.backdrop = this.add.image(0, 0, "valley_backdrop").setOrigin(0.5, 0.5).setDepth(0);
      this.duskOverlay = this.add.rectangle(0, 0, 1280, 720, 462880, 0.14).setOrigin(0, 0).setDepth(1);
      this.worldRoot = this.add.container(0, 0).setDepth(5);
      this.buildWorldScene();
      this.hudRoot = this.add.container(0, 0).setDepth(40);
      this.buildTopHud();
      this.buildBanner();
      this.buildTitleOverlay();
      this.buildPauseOverlay();
      this.buildEndOverlay();
      this.setupKeyboard();
      this.layoutAll(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.audio.updateTurbineHum(0, false);
      });
      this.registerWindowHandle();
    }
    handleResize(gameSize) {
      this.layoutAll(gameSize.width, gameSize.height);
    }
    registerWindowHandle() {
      const syncState = () => {
        const t = this.sim.telemetry;
        if (!window.game) return;
        window.game.state.screen = this.sim.screen;
        window.game.state.score = Math.round(t.score);
        window.game.state.lives = Math.ceil(t.stability / 25);
        window.game.state.player = {
          stability: Math.round(t.stability),
          deliveredMw: Number(t.deliveredMw.toFixed(1)),
          demandMw: Number(t.demandMw.toFixed(1)),
          stepUpRatio: t.stepUpRatio,
          stepDownDenom: t.stepDownDenom,
          lineLossMw: Number(t.lineLossMw.toFixed(1)),
          shiftRemaining: Number(t.shiftRemaining.toFixed(1))
        };
      };
      window.game = {
        state: {
          screen: this.sim.screen,
          score: 0,
          lives: 4,
          player: {
            stability: 100,
            deliveredMw: 71.2,
            demandMw: 48,
            stepUpRatio: 5,
            stepDownDenom: 5,
            lineLossMw: 44.8,
            shiftRemaining: 120
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds / (1 / 60)));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.sim.step(stepDt);
            this.animTime += stepDt;
          }
          this.renderDynamicFrame(0.016);
          syncState();
        },
        pause: () => {
          if (this.sim.screen === "playing") {
            this.sim.paused = true;
            this.pauseOverlay.setVisible(true);
          }
        },
        resume: () => {
          this.sim.paused = false;
          this.pauseOverlay.setVisible(false);
        }
      };
      syncState();
    }
    buildWorldScene() {
      this.waterGfx = this.add.graphics();
      this.damStructureGfx = this.add.graphics();
      this.fluxGfx = this.add.graphics();
      this.powerLineGfx = this.add.graphics();
      this.townGlowGfx = this.add.graphics();
      this.fxGfx = this.add.graphics();
      this.worldRoot.add([this.waterGfx, this.damStructureGfx, this.fluxGfx]);
      this.drawDamArchitecture();
      for (let i = 0; i < 2; i++) {
        const pos = TURBINE_POS[i];
        const coil = this.add.image(pos.x, pos.y, "copper_coil").setScale(0.46);
        const rotor = this.add.image(pos.x, pos.y, "turbine_rotor").setScale(0.36);
        this.coilSprites.push(coil);
        this.rotorSprites.push(rotor);
        this.worldRoot.add([coil, rotor]);
        const magBtn = this.createButton(
          pos.x + 102,
          pos.y - 4,
          96,
          50,
          `MAG ${i === 0 ? "A" : "B"}`,
          "1.0 T",
          () => {
            if (this.sim.screen !== "playing") return;
            this.audio.unlockAndStart();
            this.sim.cycleMagnet(i);
            this.audio.play("magnet");
            hapticTap(12);
            this.spawnBurst(pos.x, pos.y, 3718648, 8);
          }
        );
        this.magnetButtons.push(magBtn);
        this.worldRoot.add(magBtn.container);
        const readout = this.add.text(pos.x + 10, pos.y + 66, "300 RPM | \u0394\u03A6/\u0394t 12.0 | 12kV", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          fontStyle: "bold",
          color: "#e2e8f0",
          backgroundColor: "#0f172acc",
          padding: { x: 5, y: 2 }
        }).setOrigin(0.5, 0.5);
        this.turbineReadouts.push(readout);
        this.worldRoot.add(readout);
      }
      const faradayBg = this.add.graphics();
      faradayBg.fillStyle(725794, 0.9);
      faradayBg.fillRoundedRect(256, 616, 266, 66, 10);
      faradayBg.lineStyle(2, 16096779, 0.85);
      faradayBg.strokeRoundedRect(256, 616, 266, 66, 10);
      this.worldRoot.add(faradayBg);
      const faradayTitle = this.add.text(389, 632, "FARADAY INDUCTION: \u03B5 = -N \u0394\u03A6/\u0394t", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5, 0.5);
      this.faradayPlateText = this.add.text(389, 658, "V_gen: 12.0 kV  |  P_gen: 116 MW", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5, 0.5);
      this.worldRoot.add([faradayTitle, this.faradayPlateText]);
      this.stepUpSprite = this.add.image(STEP_UP_POS.x, STEP_UP_POS.y, "transformer_unit").setScale(0.54);
      this.worldRoot.add(this.stepUpSprite);
      this.buildTransformerControls(
        STEP_UP_POS.x,
        572,
        "STEP-UP (N\u2082/N\u2081)",
        () => this.onAdjustStepUp(-1),
        () => this.onAdjustStepUp(1),
        true
      );
      const t1 = this.add.image(TOWER1_POS.x, TOWER1_POS.y, "transmission_tower").setScale(0.62);
      const t2 = this.add.image(TOWER2_POS.x, TOWER2_POS.y, "transmission_tower").setScale(0.62);
      this.towerSprites.push(t1, t2);
      this.worldRoot.add([t1, t2]);
      this.stepDownSprite = this.add.image(STEP_DOWN_POS.x, STEP_DOWN_POS.y, "transformer_unit").setScale(0.52);
      this.worldRoot.add(this.stepDownSprite);
      this.buildTransformerControls(
        STEP_DOWN_POS.x,
        572,
        "STEP-DOWN (N\u2082/N\u2081)",
        () => this.onAdjustStepDown(-1),
        () => this.onAdjustStepDown(1),
        false
      );
      this.townSprite = this.add.image(TOWN_POS.x, TOWN_POS.y, "town_village").setScale(0.56);
      this.worldRoot.add([this.townSprite, this.townGlowGfx]);
      const townPlate = this.add.graphics();
      townPlate.fillStyle(725794, 0.88);
      townPlate.fillRoundedRect(TOWN_POS.x - 94, 554, 188, 56, 10);
      townPlate.lineStyle(2, 6583435, 0.75);
      townPlate.strokeRoundedRect(TOWN_POS.x - 94, 554, 188, 56, 10);
      this.worldRoot.add(townPlate);
      const townHeader = this.add.text(TOWN_POS.x, 570, "VALLEY HOMES", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#cbd5e1"
      }).setOrigin(0.5, 0.5);
      this.townStatusText = this.add.text(TOWN_POS.x, 592, "100% POWERED", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(0.5, 0.5);
      this.worldRoot.add([townHeader, this.townStatusText]);
      this.worldRoot.add(this.powerLineGfx);
      this.lineLossPlateGfx = this.add.graphics();
      this.worldRoot.add(this.lineLossPlateGfx);
      this.lineLossTitleText = this.add.text(875, 218, "HIGH-VOLTAGE LINE  |  I\xB2R HEAT LOSS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5, 0.5);
      this.lineLossValueText = this.add.text(875, 244, "60 kV  |  1933 A  |  -44.8 MW LOSS", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5, 0.5);
      this.worldRoot.add([this.lineLossTitleText, this.lineLossValueText]);
      this.breakerButtons = {
        gen: this.createBreakerControl("gen"),
        line: this.createBreakerControl("line"),
        town: this.createBreakerControl("town")
      };
      this.worldRoot.add([
        this.breakerButtons.gen.container,
        this.breakerButtons.line.container,
        this.breakerButtons.town.container
      ]);
      this.worldRoot.add(this.fxGfx);
    }
    drawDamArchitecture() {
      const g = this.damStructureGfx;
      g.clear();
      g.fillStyle(1976635, 0.85);
      g.fillRect(520, 520, 880, 240);
      g.fillStyle(2569799, 0.92);
      g.fillRect(520, 514, 880, 12);
      g.fillStyle(4674921, 1);
      g.fillRoundedRect(STEP_UP_POS.x - 82, 512, 164, 18, 4);
      g.fillRoundedRect(STEP_DOWN_POS.x - 82, 512, 164, 18, 4);
      g.fillStyle(6583435, 1);
      g.beginPath();
      g.moveTo(238, 210);
      g.lineTo(445, 210);
      g.lineTo(542, 465);
      g.lineTo(542, 700);
      g.lineTo(238, 700);
      g.closePath();
      g.fillPath();
      g.fillStyle(4674921, 0.9);
      g.fillRect(238, 210, 20, 490);
      g.lineStyle(3, 1976635, 0.95);
      g.beginPath();
      g.moveTo(238, 210);
      g.lineTo(445, 210);
      g.lineTo(542, 465);
      g.lineTo(542, 700);
      g.lineTo(238, 700);
      g.closePath();
      g.strokePath();
      g.fillStyle(1515827, 0.96);
      g.fillRoundedRect(272, 264, 240, 336, 14);
      g.lineStyle(2, 9741240, 0.6);
      g.strokeRoundedRect(272, 264, 240, 336, 14);
      for (const pos of TURBINE_POS) {
        g.fillStyle(988970, 1);
        g.fillRect(228, pos.y - 26, 78, 52);
        g.lineStyle(3, 3359061, 1);
        g.strokeRect(228, pos.y - 26, 78, 52);
        g.lineStyle(3, 9741240, 0.9);
        for (let barY = pos.y - 20; barY <= pos.y + 20; barY += 10) {
          g.lineBetween(232, barY, 246, barY);
        }
      }
      const damLabel = this.add.text(345, 232, "HYDRO DAM CUTAWAY", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#f1f5f9",
        stroke: "#0f172a",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      const resLabel = this.add.text(118, 226, "MOUNTAIN RESERVOIR", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#bae6fd",
        stroke: "#0f172a",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.worldRoot.add([damLabel, resLabel]);
    }
    buildTransformerControls(cx, cy, title, onDec, onInc, isStepUp) {
      const cardW = 176;
      const cardH = 92;
      const bg = this.add.graphics();
      bg.fillStyle(725794, 0.92);
      bg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 10);
      bg.lineStyle(2, isStepUp ? 3718648 : 3462041, 0.8);
      bg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 10);
      this.worldRoot.add(bg);
      const header = this.add.text(cx, cy - 30, title, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: isStepUp ? "#7dd3fc" : "#6ee7b7"
      }).setOrigin(0.5, 0.5);
      const ratioText = this.add.text(cx, cy - 2, isStepUp ? "5\xD7" : "1/5", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5);
      const voltText = this.add.text(cx, cy + 29, isStepUp ? "LINE: 60 kV" : "TOWN: 12.0 kV", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0.5, 0.5);
      const decBtn = this.createButton(cx - 58, cy - 2, 44, 40, "\u2212", void 0, onDec);
      const incBtn = this.createButton(cx + 58, cy - 2, 44, 40, "+", void 0, onInc);
      this.worldRoot.add([header, ratioText, voltText, decBtn.container, incBtn.container]);
      if (isStepUp) {
        this.stepUpRatioText = ratioText;
        this.stepUpVoltText = voltText;
      } else {
        this.stepDownRatioText = ratioText;
        this.stepDownVoltText = voltText;
      }
    }
    createBreakerControl(id) {
      const pos = BREAKER_POS[id];
      const labelMap = {
        gen: "GEN BRK",
        line: "LINE BRK",
        town: "TOWN BRK"
      };
      return this.createButton(pos.x, pos.y, 92, 46, labelMap[id], "CLOSED", () => {
        if (this.sim.screen !== "playing") return;
        this.audio.unlockAndStart();
        if (this.sim.resetBreaker(id)) {
          this.audio.play("breaker_reset");
          hapticTap(18);
          this.spawnBurst(pos.x, pos.y, 3462041, 12);
        } else {
          this.audio.play("click");
        }
      });
    }
    onAdjustStepUp(delta) {
      if (this.sim.screen !== "playing") return;
      this.audio.unlockAndStart();
      if (this.sim.adjustStepUp(delta)) {
        this.audio.play("click");
        hapticTap(10);
        this.spawnBurst(STEP_UP_POS.x, STEP_UP_POS.y - 50, 3718648, 6);
      }
    }
    onAdjustStepDown(delta) {
      if (this.sim.screen !== "playing") return;
      this.audio.unlockAndStart();
      if (this.sim.adjustStepDown(delta)) {
        this.audio.play("click");
        hapticTap(10);
        this.spawnBurst(STEP_DOWN_POS.x, STEP_DOWN_POS.y - 50, 3462041, 6);
      }
    }
    createButton(x, y, width, height, text, subtext, onClick) {
      const container = this.add.container(x, y);
      const bg = this.add.graphics();
      const label = this.add.text(0, subtext ? -8 : 0, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: subtext ? "12px" : "20px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5, 0.5);
      container.add([bg, label]);
      let sublabel;
      if (subtext !== void 0) {
        sublabel = this.add.text(0, 10, subtext, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#38bdf8"
        }).setOrigin(0.5, 0.5);
        container.add(sublabel);
      }
      const btn = { container, bg, label, sublabel, width, height };
      this.styleButton(btn, 1976635, 4674921);
      container.setSize(width, height);
      container.setInteractive({ useHandCursor: true });
      container.on("pointerdown", () => {
        container.setScale(0.94);
        onClick();
      });
      container.on("pointerup", () => container.setScale(1));
      container.on("pointerout", () => container.setScale(1));
      return btn;
    }
    styleButton(btn, fillColor, strokeColor, fillAlpha = 0.95) {
      btn.bg.clear();
      btn.bg.fillStyle(fillColor, fillAlpha);
      btn.bg.fillRoundedRect(-btn.width / 2, -btn.height / 2, btn.width, btn.height, 8);
      btn.bg.lineStyle(2, strokeColor, 1);
      btn.bg.strokeRoundedRect(-btn.width / 2, -btn.height / 2, btn.width, btn.height, 8);
    }
    buildTopHud() {
      this.hudBgGfx = this.add.graphics();
      this.hudStabilityBarGfx = this.add.graphics();
      this.hudSparklineGfx = this.add.graphics();
      this.hudDemandText = this.add.text(0, 0, "DEMAND: 48 MW", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fbbf24"
      });
      this.hudDeliveredText = this.add.text(0, 0, "DELIVERED: 71 MW", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#34d399"
      });
      this.hudStabilityLabel = this.add.text(0, 0, "GRID STABILITY 100%", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e2e8f0"
      });
      this.hudClockText = this.add.text(0, 0, "18:00  |  2:00 LEFT", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5, 0);
      this.hudShiftSubText = this.add.text(0, 0, "PEAK EVENING DEMAND WAVE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0.5, 0);
      this.hudScoreText = this.add.text(0, 0, "SCORE: 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(1, 0);
      this.hudEffText = this.add.text(0, 0, "EFF: 61%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#7dd3fc"
      }).setOrigin(1, 0);
      this.muteBtn = this.createButton(0, 0, 44, 44, "SFX", void 0, () => {
        this.audio.unlockAndStart();
        const muted = this.audio.toggleMute();
        this.muteBtn.label.setText(muted ? "OFF" : "SFX");
        this.muteBtn.label.setFontSize(13);
        this.styleButton(this.muteBtn, muted ? 3359061 : 1976635, muted ? 15680580 : 3718648);
      });
      this.muteBtn.label.setFontSize(13);
      this.pauseBtn = this.createButton(0, 0, 44, 44, "II", void 0, () => {
        if (this.sim.screen !== "playing") return;
        this.audio.unlockAndStart();
        this.audio.play("click");
        this.sim.paused = !this.sim.paused;
        this.pauseOverlay.setVisible(this.sim.paused);
      });
      this.pauseBtn.label.setFontSize(15);
      this.hudRoot.add([
        this.hudBgGfx,
        this.hudStabilityBarGfx,
        this.hudSparklineGfx,
        this.hudDemandText,
        this.hudDeliveredText,
        this.hudStabilityLabel,
        this.hudClockText,
        this.hudShiftSubText,
        this.hudScoreText,
        this.hudEffText,
        this.muteBtn.container,
        this.pauseBtn.container
      ]);
    }
    buildBanner() {
      this.bannerContainer = this.add.container(0, 0).setDepth(45).setVisible(false);
      this.bannerBg = this.add.graphics();
      this.bannerText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fef08a"
      }).setOrigin(0.5, 0.5);
      this.bannerContainer.add([this.bannerBg, this.bannerText]);
    }
    buildTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(60);
      const scrim = this.add.rectangle(0, 0, 2400, 1400, 462879, 0.58).setOrigin(0.5, 0.5);
      const panel = this.add.graphics();
      panel.fillStyle(792104, 0.94);
      panel.fillRoundedRect(-330, -195, 660, 390, 16);
      panel.lineStyle(3, 16096779, 0.92);
      panel.strokeRoundedRect(-330, -195, 660, 390, 16);
      const badge = this.add.text(0, -158, "HYDROELECTRIC POWER GRID SIMULATION", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#38bdf8"
      }).setOrigin(0.5, 0.5);
      const title = this.add.text(0, -112, "MOUNTAIN SURGE GRID", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "42px",
        fontStyle: "bold",
        color: "#f8fafc",
        stroke: "#0f172a",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5);
      const subtitle = this.add.text(
        0,
        -60,
        "Keep the alpine valley electrified through Peak Evening Demand (18:00\u201322:00).",
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#cbd5e1",
          align: "center"
        }
      ).setOrigin(0.5, 0.5);
      const isTouch = isCoarsePointer();
      const verb = isTouch ? "Tap" : "Click";
      const bullets = this.add.text(
        0,
        24,
        [
          `\u2022 FARADAY'S LAW (\u03B5 = -N \u0394\u03A6/\u0394t): ${verb} MAG switches to boost field & clear jammed logs.`,
          `\u2022 TRANSFORMERS (V\u2082/V\u2081 = N\u2082/N\u2081): Step UP voltage to cut I\xB2R heat loss, step DOWN for homes.`,
          `\u2022 BREAKERS: ${verb} tripped red breakers to restore power before Grid Stability hits 0%.`
        ].join("\n"),
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          color: "#e2e8f0",
          lineSpacing: 9,
          wordWrap: { width: 590 }
        }
      ).setOrigin(0.5, 0.5);
      const startBtn = this.createButton(0, 132, 260, 56, "START EVENING SHIFT", void 0, () => {
        this.startNewShift();
      });
      startBtn.label.setFontSize(20);
      this.styleButton(startBtn, 14251782, 16639626);
      this.titleOverlay.add([scrim, panel, badge, title, subtitle, bullets, startBtn.container]);
    }
    buildPauseOverlay() {
      this.pauseOverlay = this.add.container(0, 0).setDepth(65).setVisible(false);
      const scrim = this.add.rectangle(0, 0, 2400, 1400, 462879, 0.65).setOrigin(0.5, 0.5);
      const panel = this.add.graphics();
      panel.fillStyle(792104, 0.96);
      panel.fillRoundedRect(-190, -110, 380, 220, 14);
      panel.lineStyle(2, 3718648, 0.9);
      panel.strokeRoundedRect(-190, -110, 380, 220, 14);
      const header = this.add.text(0, -64, "SHIFT PAUSED", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "28px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5, 0.5);
      const resumeBtn = this.createButton(0, -2, 200, 48, "RESUME SHIFT", void 0, () => {
        this.audio.play("click");
        this.sim.paused = false;
        this.pauseOverlay.setVisible(false);
      });
      resumeBtn.label.setFontSize(17);
      this.styleButton(resumeBtn, 165063, 8246268);
      const restartBtn = this.createButton(0, 60, 200, 44, "RESTART SHIFT", void 0, () => {
        this.pauseOverlay.setVisible(false);
        this.startNewShift();
      });
      restartBtn.label.setFontSize(15);
      this.styleButton(restartBtn, 1976635, 6583435);
      this.pauseOverlay.add([scrim, panel, header, resumeBtn.container, restartBtn.container]);
    }
    buildEndOverlay() {
      this.endOverlay = this.add.container(0, 0).setDepth(65).setVisible(false);
      const scrim = this.add.rectangle(0, 0, 2400, 1400, 462879, 0.72).setOrigin(0.5, 0.5);
      const panel = this.add.graphics();
      panel.fillStyle(792104, 0.96);
      panel.fillRoundedRect(-270, -175, 540, 350, 16);
      panel.lineStyle(3, 16096779, 0.92);
      panel.strokeRoundedRect(-270, -175, 540, 350, 16);
      this.endTitleText = this.add.text(0, -124, "SHIFT COMPLETE!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "34px",
        fontStyle: "bold",
        color: "#34d399"
      }).setOrigin(0.5, 0.5);
      this.endGradeText = this.add.text(0, -76, "GRID ENGINEER GRADE: A", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5, 0.5);
      this.endSummaryText = this.add.text(0, 8, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#e2e8f0",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5, 0.5);
      const retryBtn = this.createButton(0, 118, 230, 52, "PLAY NEW SHIFT", void 0, () => {
        this.startNewShift();
      });
      retryBtn.label.setFontSize(18);
      this.styleButton(retryBtn, 14251782, 16639626);
      this.endOverlay.add([
        scrim,
        panel,
        this.endTitleText,
        this.endGradeText,
        this.endSummaryText,
        retryBtn.container
      ]);
    }
    startNewShift() {
      this.audio.unlockAndStart();
      this.audio.play("breaker_reset");
      hapticTap(15);
      for (const vis of this.logVisuals.values()) {
        vis.sprite.destroy();
        vis.ring.destroy();
        vis.tag.destroy();
      }
      this.logVisuals.clear();
      this.sim.resetForNewShift(true);
      this.titleOverlay.setVisible(false);
      this.endOverlay.setVisible(false);
      this.pauseOverlay.setVisible(false);
    }
    handleShiftEnd(victory) {
      const t = this.sim.telemetry;
      const finalScore = Math.round(t.score);
      let grade = "C";
      if (victory) {
        if (t.avgEfficiencyPct >= 88 && t.stability >= 80) grade = "S";
        else if (t.avgEfficiencyPct >= 78 && t.stability >= 55) grade = "A";
        else if (t.avgEfficiencyPct >= 65) grade = "B";
      } else {
        grade = "F";
      }
      if (finalScore > this.progress.bestScore) this.progress.bestScore = finalScore;
      if (victory) {
        this.progress.shiftsCompleted += 1;
        if (t.avgEfficiencyPct > this.progress.bestEfficiency) {
          this.progress.bestEfficiency = t.avgEfficiencyPct;
        }
      }
      void saveProgress(this.progress);
      this.endTitleText.setText(victory ? "VALLEY ELECTRIFIED!" : "TOTAL GRID BLACKOUT");
      this.endTitleText.setColor(victory ? "#34d399" : "#f87171");
      this.endGradeText.setText(
        victory ? `ENGINEERING GRADE: ${grade}` : `BLACKOUT AT ${t.clockText}  \u2022  TRY AGAIN`
      );
      this.endSummaryText.setText(
        [
          `SCORE: ${finalScore}  (BEST: ${this.progress.bestScore})`,
          `AVG TRANSMISSION EFFICIENCY: ${t.avgEfficiencyPct}%`,
          `PEAK DELIVERED POWER: ${t.peakDeliveredMw} MW`,
          `LOGS CLEARED: ${t.logsCleared}  |  BREAKERS RESET: ${t.breakersReset}`
        ].join("\n")
      );
      this.endOverlay.setVisible(true);
    }
    setupKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-ENTER", () => {
        if (this.sim.screen !== "playing") this.startNewShift();
      });
      kb.on("keydown-SPACE", () => {
        if (this.sim.screen !== "playing") {
          this.startNewShift();
          return;
        }
        this.audio.unlockAndStart();
        const res = this.sim.quickAction();
        if (res.kind === "breaker") this.audio.play("breaker_reset");
        else if (res.kind === "log") this.audio.play("log_clear");
      });
      kb.on("keydown-ONE", () => {
        if (this.sim.screen !== "playing") return;
        this.audio.unlockAndStart();
        this.sim.cycleMagnet(0);
        this.audio.play("magnet");
      });
      kb.on("keydown-TWO", () => {
        if (this.sim.screen !== "playing") return;
        this.audio.unlockAndStart();
        this.sim.cycleMagnet(1);
        this.audio.play("magnet");
      });
      kb.on("keydown-Q", () => this.onAdjustStepUp(-1));
      kb.on("keydown-W", () => this.onAdjustStepUp(1));
      kb.on("keydown-A", () => this.onAdjustStepDown(-1));
      kb.on("keydown-S", () => this.onAdjustStepDown(1));
      kb.on("keydown-M", () => {
        this.audio.unlockAndStart();
        const muted = this.audio.toggleMute();
        this.muteBtn.label.setText(muted ? "OFF" : "SFX");
      });
      kb.on("keydown-P", () => {
        if (this.sim.screen !== "playing") return;
        this.sim.paused = !this.sim.paused;
        this.pauseOverlay.setVisible(this.sim.paused);
      });
    }
    layoutAll(width, height) {
      const safeW = Math.max(320, width);
      const safeH = Math.max(300, height);
      const compact = safeW < 900 || safeH < 460;
      const barHeight = compact ? 58 : 74;
      const bgScale = Math.max(safeW / 2048, safeH / 1024);
      this.backdrop.setPosition(safeW / 2, safeH / 2).setScale(bgScale);
      this.duskOverlay.setSize(safeW, safeH);
      const availH = safeH - barHeight;
      const worldScale = Math.min(safeW / WORLD_W, availH / (WORLD_H - 90));
      const clampedScale = Math.max(0.35, Math.min(1.25, worldScale));
      const offsetX = (safeW - WORLD_W * clampedScale) / 2;
      const offsetY = barHeight + (availH - (WORLD_H - 90) * clampedScale) / 2 - 90 * clampedScale;
      this.worldRoot.setPosition(offsetX, offsetY).setScale(clampedScale);
      const leftPad = compact ? 54 : 16;
      const rightPad = 14;
      const stabW = compact ? Math.min(180, safeW * 0.24) : Math.min(260, safeW * 0.24);
      const sparkW = compact ? Math.min(150, safeW * 0.2) : Math.min(230, safeW * 0.22);
      const sparkH = compact ? 24 : 30;
      const sparkX = safeW / 2 - sparkW / 2;
      const sparkY = compact ? 29 : 39;
      this.hudLayout = {
        width: safeW,
        height: safeH,
        compact,
        barHeight,
        stabX: leftPad,
        stabY: compact ? 38 : 48,
        stabW,
        sparkX,
        sparkY,
        sparkW,
        sparkH
      };
      this.hudBgGfx.clear();
      this.hudBgGfx.fillStyle(594207, 0.92);
      this.hudBgGfx.fillRect(0, 0, safeW, barHeight);
      this.hudBgGfx.lineStyle(2, 3359061, 0.9);
      this.hudBgGfx.lineBetween(0, barHeight, safeW, barHeight);
      const fontSmall = compact ? "11px" : "13px";
      const fontMed = compact ? "12px" : "14px";
      this.hudDeliveredText.setFontSize(fontMed).setPosition(leftPad, compact ? 6 : 10);
      this.hudDemandText.setFontSize(fontMed).setPosition(leftPad + (compact ? 112 : 148), compact ? 6 : 10);
      this.hudStabilityLabel.setFontSize(fontSmall).setPosition(leftPad, compact ? 23 : 30);
      this.hudClockText.setFontSize(fontMed).setPosition(safeW / 2, compact ? 5 : 8);
      this.hudShiftSubText.setFontSize(compact ? "9px" : "11px").setPosition(safeW / 2, compact ? 19 : 23).setVisible(!compact);
      const btnY = barHeight / 2;
      const pauseX = safeW - rightPad - 22;
      const muteX = pauseX - 52;
      this.pauseBtn.container.setPosition(pauseX, btnY);
      this.muteBtn.container.setPosition(muteX, btnY);
      const scoreRight = muteX - 32;
      this.hudScoreText.setFontSize(fontMed).setPosition(scoreRight, compact ? 10 : 14);
      this.hudEffText.setFontSize(fontSmall).setPosition(scoreRight, compact ? 30 : 38);
      this.bannerContainer.setPosition(safeW / 2, barHeight + 24);
      const overlayScale = Math.min(1, (safeW - 32) / 680, (safeH - 28) / 410);
      this.titleOverlay.setPosition(safeW / 2, safeH / 2).setScale(overlayScale);
      this.endOverlay.setPosition(safeW / 2, safeH / 2).setScale(Math.min(1, (safeW - 32) / 560, (safeH - 28) / 370));
      this.pauseOverlay.setPosition(safeW / 2, safeH / 2).setScale(Math.min(1, (safeW - 32) / 400, (safeH - 28) / 240));
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.animTime += dt;
      this.sim.step(dt);
      const avgRpmNorm = (this.sim.turbines[0].rpm + this.sim.turbines[1].rpm) / 600;
      this.audio.updateTurbineHum(avgRpmNorm, this.sim.screen === "playing" && !this.sim.paused);
      this.updateParticles(dt);
      this.renderDynamicFrame(dt);
      if (window.game) {
        const t = this.sim.telemetry;
        window.game.state.screen = this.sim.screen;
        window.game.state.score = Math.round(t.score);
        window.game.state.lives = Math.ceil(t.stability / 25);
        window.game.state.player = {
          stability: Math.round(t.stability),
          deliveredMw: Number(t.deliveredMw.toFixed(1)),
          demandMw: Number(t.demandMw.toFixed(1)),
          stepUpRatio: t.stepUpRatio,
          stepDownDenom: t.stepDownDenom,
          lineLossMw: Number(t.lineLossMw.toFixed(1)),
          shiftRemaining: Number(t.shiftRemaining.toFixed(1))
        };
      }
    }
    renderDynamicFrame(_dt) {
      const t = this.sim.telemetry;
      const shiftFrac = t.shiftElapsed / t.shiftDuration;
      this.duskOverlay.setFillStyle(396572, 0.12 + shiftFrac * 0.28);
      this.renderWaterAndPenstocks();
      this.renderTurbinesAndFlux();
      this.syncLogVisuals();
      this.renderPowerLines();
      this.renderTownWindows();
      this.renderBreakersAndTransformers();
      this.renderParticles();
      this.renderTopHud();
      this.renderBanner();
    }
    renderWaterAndPenstocks() {
      const g = this.waterGfx;
      g.clear();
      g.fillStyle(959977, 0.56);
      g.beginPath();
      g.moveTo(0, 700);
      g.lineTo(0, 250);
      for (let x = 0; x <= 242; x += 16) {
        const waveY = 250 + Math.sin(x * 0.045 + this.animTime * 2.4) * 4.5;
        g.lineTo(x, waveY);
      }
      g.lineTo(242, 700);
      g.closePath();
      g.fillPath();
      g.fillStyle(223649, 0.5);
      g.fillRect(0, 320, 242, 380);
      g.lineStyle(3, 14742270, 0.72);
      g.beginPath();
      for (let x = 0; x <= 240; x += 12) {
        const waveY = 250 + Math.sin(x * 0.045 + this.animTime * 2.4) * 4.5;
        if (x === 0) g.moveTo(x, waveY);
        else g.lineTo(x, waveY);
      }
      g.strokePath();
      for (let i = 0; i < 2; i++) {
        const turb = this.sim.turbines[i];
        const pos = TURBINE_POS[i];
        const flowSpeed = turb.jammedByLogId !== null ? 0.12 : 1;
        g.fillStyle(3718648, turb.jammedByLogId !== null ? 0.28 : 0.62);
        g.fillRect(236, pos.y - 18, 72, 36);
        g.lineStyle(3, 14742270, turb.jammedByLogId !== null ? 0.25 : 0.8);
        for (let k = 0; k < 3; k++) {
          const phase = (this.animTime * 2.2 * flowSpeed + k * 0.33) % 1 * 68;
          const sx = 236 + phase;
          const sy = pos.y - 8 + k * 8;
          g.lineBetween(sx, sy, Math.min(306, sx + 14), sy);
        }
      }
      g.fillStyle(165063, 0.55);
      g.fillRect(535, 650, 865, 55);
      g.lineStyle(2, 12248829, 0.5);
      for (let k = 0; k < 6; k++) {
        const rx = 545 + (this.animTime * 90 + k * 140) % 840;
        g.lineBetween(rx, 668 + k % 2 * 10, rx + 36, 668 + k % 2 * 10);
      }
    }
    renderTurbinesAndFlux() {
      const g = this.fluxGfx;
      g.clear();
      for (let i = 0; i < 2; i++) {
        const turb = this.sim.turbines[i];
        const pos = TURBINE_POS[i];
        this.rotorSprites[i].setRotation(turb.angle);
        if (turb.magnetLevel > 0) {
          const pulse = 0.72 + Math.sin(this.animTime * 6 + i) * 0.28;
          const fieldColor = turb.magnetLevel === 2 ? 16096779 : 3718648;
          const radius = 56 + (turb.magnetLevel === 2 ? 6 : 2);
          g.lineStyle(turb.magnetLevel === 2 ? 4 : 2.5, fieldColor, 0.55 * pulse);
          g.strokeCircle(pos.x, pos.y, radius);
          if (turb.fluxRateWbS > 0.5) {
            g.lineStyle(3, 16638023, Math.min(0.85, turb.fluxRateWbS / 20));
            g.strokeCircle(pos.x, pos.y, 44);
          }
        }
        const btn = this.magnetButtons[i];
        if (turb.magnetLevel === 0) {
          this.styleButton(btn, 1976635, 6583435);
          btn.sublabel?.setText("OFF (0T)").setColor("#94a3b8");
        } else if (turb.magnetLevel === 1) {
          this.styleButton(btn, 805486, 3718648);
          btn.sublabel?.setText("1.0 T").setColor("#7dd3fc");
        } else {
          this.styleButton(btn, 7877903, 16498468);
          btn.sublabel?.setText("BOOST 1.6T").setColor("#fde047");
        }
        const jammedTag = turb.jammedByLogId !== null ? " [JAM!]" : "";
        this.turbineReadouts[i].setText(
          `${Math.round(turb.rpm)} RPM | \u0394\u03A6/\u0394t ${turb.fluxRateWbS.toFixed(1)} | ${turb.inducedKv.toFixed(1)}kV${jammedTag}`
        );
        this.turbineReadouts[i].setColor(
          turb.jammedByLogId !== null ? "#f87171" : turb.fluxRateWbS < 0.5 ? "#94a3b8" : "#e2e8f0"
        );
      }
      const t = this.sim.telemetry;
      this.faradayPlateText.setText(
        `V_gen: ${t.genVoltageKv.toFixed(1)} kV  |  P_gen: ${Math.round(t.generatedMw)} MW`
      );
    }
    syncLogVisuals() {
      const activeIds = /* @__PURE__ */ new Set();
      for (const log of this.sim.logs) {
        activeIds.add(log.id);
        let vis = this.logVisuals.get(log.id);
        const laneY = TURBINE_POS[log.lane].y;
        const worldX = 36 + log.x * 188;
        const worldY = laneY + log.yOffset + Math.sin(log.bobPhase) * 4;
        if (!vis) {
          const sprite = this.add.image(worldX, worldY, "floating_log").setScale(0.38).setInteractive({ useHandCursor: true });
          sprite.on("pointerdown", () => {
            if (this.sim.screen !== "playing") return;
            this.audio.unlockAndStart();
            if (this.sim.clearLog(log.id)) {
              this.audio.play("log_clear");
              hapticTap(14);
              this.spawnBurst(sprite.x, sprite.y, 8246268, 14);
            }
          });
          const ring = this.add.graphics();
          const tag = this.add.text(worldX, worldY - 24, "CLEAR", {
            fontFamily: "ChakraPetch, sans-serif",
            fontSize: "12px",
            fontStyle: "bold",
            color: "#fef08a",
            backgroundColor: "#7f1d1dcc",
            padding: { x: 5, y: 2 }
          }).setOrigin(0.5, 0.5);
          this.worldRoot.add([ring, sprite, tag]);
          vis = { sprite, ring, tag };
          this.logVisuals.set(log.id, vis);
        }
        vis.sprite.setPosition(worldX, worldY);
        vis.sprite.setRotation(Math.sin(log.bobPhase * 0.7) * 0.06);
        vis.tag.setPosition(worldX, worldY - 26);
        vis.tag.setText(log.jammed ? "JAMMED! TAP" : "LOG");
        vis.tag.setBackgroundColor(log.jammed ? "#b91c1cee" : "#0f172acc");
        vis.ring.clear();
        const pulse = 0.55 + Math.sin(this.animTime * 8) * 0.45;
        vis.ring.lineStyle(log.jammed ? 3 : 2, log.jammed ? 15680580 : 16498468, pulse);
        vis.ring.strokeRoundedRect(worldX - 48, worldY - 20, 96, 40, 12);
      }
      for (const [id, vis] of this.logVisuals.entries()) {
        if (!activeIds.has(id)) {
          vis.sprite.destroy();
          vis.ring.destroy();
          vis.tag.destroy();
          this.logVisuals.delete(id);
        }
      }
    }
    renderPowerLines() {
      const g = this.powerLineGfx;
      g.clear();
      const t = this.sim.telemetry;
      const anyTripped = this.sim.breakers.gen.tripped || this.sim.breakers.line.tripped || this.sim.breakers.town.tripped;
      const energized = !anyTripped && t.deliveredMw > 0.5;
      const heat = t.heatRatio;
      const wireColor = !energized ? 4674921 : heat > 0.55 ? 16347926 : heat > 0.25 ? 16498468 : 3718648;
      const glowColor = !energized ? 3359061 : heat > 0.45 ? 15680580 : 8246268;
      g.lineStyle(4, this.sim.breakers.gen.tripped ? 4674921 : 16498468, 0.9);
      g.lineBetween(414, 342, 514, 424);
      g.lineBetween(414, 506, 514, 424);
      g.lineBetween(514, 424, STEP_UP_POS.x - 42, STEP_UP_POS.y - 36);
      const t1TopY = TOWER1_POS.y - 26;
      const t1BotY = TOWER1_POS.y + 12;
      const t2TopY = TOWER2_POS.y - 26;
      const t2BotY = TOWER2_POS.y + 12;
      const spans = [
        // Upper phase line
        [STEP_UP_POS.x + 12, STEP_UP_POS.y - 54, TOWER1_POS.x - 32, t1TopY, 18],
        [TOWER1_POS.x - 32, t1TopY, TOWER1_POS.x + 32, t1TopY, 2],
        [TOWER1_POS.x + 32, t1TopY, TOWER2_POS.x - 32, t2TopY, 22],
        [TOWER2_POS.x - 32, t2TopY, TOWER2_POS.x + 32, t2TopY, 2],
        [TOWER2_POS.x + 32, t2TopY, STEP_DOWN_POS.x - 16, STEP_DOWN_POS.y - 54, 18],
        // Lower phase line
        [STEP_UP_POS.x + 28, STEP_UP_POS.y - 48, TOWER1_POS.x - 42, t1BotY, 20],
        [TOWER1_POS.x - 42, t1BotY, TOWER1_POS.x + 42, t1BotY, 2],
        [TOWER1_POS.x + 42, t1BotY, TOWER2_POS.x - 42, t2BotY, 26],
        [TOWER2_POS.x - 42, t2BotY, TOWER2_POS.x + 42, t2BotY, 2],
        [TOWER2_POS.x + 42, t2BotY, STEP_DOWN_POS.x - 2, STEP_DOWN_POS.y - 48, 20]
      ];
      for (const [x1, y1, x2, y2, sag] of spans) {
        if (energized && heat > 0.12) {
          const pulse = 0.7 + Math.sin(this.animTime * 9) * 0.3;
          g.lineStyle(10 + heat * 8, glowColor, (0.16 + heat * 0.38) * pulse);
          this.strokeCatenary(g, x1, y1, x2, y2, sag);
        }
        g.lineStyle(3.2, wireColor, 0.96);
        this.strokeCatenary(g, x1, y1, x2, y2, sag);
        if (energized) {
          const speed = 0.55 + Math.min(1.2, t.deliveredMw / 110);
          for (let k = 0; k < 2; k++) {
            const u = (this.animTime * speed + k * 0.5) % 1;
            const pt = this.sampleCatenary(x1, y1, x2, y2, sag, u);
            g.fillStyle(heat > 0.55 ? 16707722 : 14742270, 0.95);
            g.fillCircle(pt.x, pt.y, 4.2);
          }
        }
      }
      g.lineStyle(3.5, energized ? 3462041 : 4674921, 0.92);
      this.strokeCatenary(
        g,
        STEP_DOWN_POS.x + 26,
        STEP_DOWN_POS.y - 44,
        TOWN_POS.x - 90,
        TOWN_POS.y - 12,
        14
      );
      const plateW = 360;
      const plateH = 62;
      const px = 875 - plateW / 2;
      const py = 200;
      const borderColor = !energized ? 15680580 : heat > 0.5 ? 16347926 : heat > 0.2 ? 16498468 : 3718648;
      this.lineLossPlateGfx.clear();
      this.lineLossPlateGfx.fillStyle(725794, 0.9);
      this.lineLossPlateGfx.fillRoundedRect(px, py, plateW, plateH, 10);
      this.lineLossPlateGfx.lineStyle(2, borderColor, 0.9);
      this.lineLossPlateGfx.strokeRoundedRect(px, py, plateW, plateH, 10);
      this.lineLossTitleText.setColor(heat > 0.5 ? "#fb923c" : "#7dd3fc");
      if (anyTripped) {
        this.lineLossValueText.setText("LINE OPEN \u2014 RESET TRIPPED BREAKER").setColor("#f87171");
      } else {
        this.lineLossValueText.setText(
          `${Math.round(t.lineVoltageKv)} kV | ${Math.round(t.lineCurrentA)} A | I\xB2R -${t.lineLossMw.toFixed(1)} MW`
        ).setColor(heat > 0.5 ? "#fca5a5" : heat > 0.2 ? "#fde68a" : "#6ee7b7");
      }
    }
    sampleCatenary(x1, y1, x2, y2, sag, u) {
      const x = x1 + (x2 - x1) * u;
      const y = y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag;
      return { x, y };
    }
    strokeCatenary(g, x1, y1, x2, y2, sag) {
      g.beginPath();
      const segs = 12;
      for (let i = 0; i <= segs; i++) {
        const pt = this.sampleCatenary(x1, y1, x2, y2, sag, i / segs);
        if (i === 0) g.moveTo(pt.x, pt.y);
        else g.lineTo(pt.x, pt.y);
      }
      g.strokePath();
    }
    renderTownWindows() {
      const g = this.townGlowGfx;
      g.clear();
      const t = this.sim.telemetry;
      const ratio = t.demandMw > 0 ? Math.min(1, t.deliveredMw / t.demandMw) : 1;
      const windows = [
        [-76, 22, 12, 11],
        [-56, 22, 12, 11],
        [-34, 24, 10, 10],
        [-16, 24, 10, 10],
        [-48, -18, 22, 10],
        [-46, -34, 12, 10],
        [12, 12, 12, 12],
        [42, -32, 10, 14],
        [34, -8, 12, 12],
        [56, -8, 12, 12],
        [64, 26, 12, 12],
        [84, 26, 12, 12]
      ];
      const litCount = Math.round(ratio * windows.length);
      if (litCount > 0) {
        g.fillStyle(16498468, 0.14 * ratio);
        g.fillEllipse(TOWN_POS.x, TOWN_POS.y + 8, 240, 110);
      }
      for (let i = 0; i < windows.length; i++) {
        const [dx, dy, w, h] = windows[i];
        if (i < litCount) {
          const flicker = ratio < 0.85 ? 0.72 + Math.sin(this.animTime * 16 + i * 2.1) * 0.25 : 0.95;
          g.fillStyle(16638023, flicker);
          g.fillRect(TOWN_POS.x + dx, TOWN_POS.y + dy, w, h);
          g.fillStyle(16096779, 0.32 * flicker);
          g.fillCircle(TOWN_POS.x + dx + w / 2, TOWN_POS.y + dy + h / 2, 14);
        }
      }
      const pct = Math.round(ratio * 100);
      if (pct >= 98) {
        this.townStatusText.setText("100% POWERED").setColor("#34d399");
      } else if (pct > 0) {
        this.townStatusText.setText(`${pct}% BROWNOUT`).setColor("#fbbf24");
      } else {
        this.townStatusText.setText("BLACKOUT \u2014 DARK").setColor("#f87171");
      }
    }
    renderBreakersAndTransformers() {
      const t = this.sim.telemetry;
      this.stepUpRatioText.setText(`${STEP_UP_RATIOS[this.sim.stepUpIndex]}\xD7`);
      this.stepUpVoltText.setText(`LINE: ${Math.round(t.lineVoltageKv)} kV`);
      this.stepUpVoltText.setColor(t.lineVoltageKv > 410 ? "#f87171" : "#e2e8f0");
      this.stepDownRatioText.setText(`1/${STEP_DOWN_DENOMS[this.sim.stepDownIndex]}`);
      const townColor = t.townVoltageStatus === "high" ? "#f87171" : t.townVoltageStatus === "low" ? "#fbbf24" : "#6ee7b7";
      const townHint = t.townVoltageStatus === "high" ? " HIGH!" : t.townVoltageStatus === "low" ? " LOW!" : " OK";
      this.stepDownVoltText.setText(`TOWN: ${t.townVoltageKv.toFixed(1)}kV${townHint}`).setColor(townColor);
      for (const id of ["gen", "line", "town"]) {
        const b = this.sim.breakers[id];
        const btn = this.breakerButtons[id];
        if (b.tripped) {
          const flash = Math.sin(this.animTime * 12) > 0;
          this.styleButton(btn, flash ? 10033947 : 8330525, flash ? 16557477 : 15680580);
          btn.sublabel?.setText("TRIP! TAP").setColor("#fef08a");
        } else if (b.warningProgress > 0.05) {
          const flash = Math.sin(this.animTime * 14) > 0;
          this.styleButton(btn, flash ? 7877903 : 4528643, 16498468);
          btn.sublabel?.setText("SURGE!").setColor("#fde047");
        } else {
          this.styleButton(btn, 993570, 1096065);
          btn.sublabel?.setText("CLOSED").setColor("#6ee7b7");
        }
      }
    }
    renderTopHud() {
      const t = this.sim.telemetry;
      const h = this.hudLayout;
      this.hudDeliveredText.setText(`OUT: ${Math.round(t.deliveredMw)} MW`).setColor(t.isDeficit ? "#f87171" : "#34d399");
      this.hudDemandText.setText(`DEMAND: ${Math.round(t.demandMw)} MW`);
      const stabPct = Math.round(t.stability);
      this.hudStabilityLabel.setText(`STABILITY ${stabPct}%${t.isDeficit ? " (DRAINING!)" : ""}`).setColor(stabPct < 35 ? "#f87171" : t.isDeficit ? "#fbbf24" : "#e2e8f0");
      const g = this.hudStabilityBarGfx;
      g.clear();
      const barH = h.compact ? 11 : 14;
      g.fillStyle(1976635, 1);
      g.fillRoundedRect(h.stabX, h.stabY, h.stabW, barH, 5);
      const fillColor = stabPct < 35 ? 15680580 : stabPct < 65 ? 16096779 : 1096065;
      const fillW = Math.max(0, t.stability / 100 * h.stabW);
      if (fillW > 2) {
        g.fillStyle(fillColor, 1);
        g.fillRoundedRect(h.stabX, h.stabY, fillW, barH, 5);
      }
      g.lineStyle(1.5, 6583435, 0.85);
      g.strokeRoundedRect(h.stabX, h.stabY, h.stabW, barH, 5);
      const remMin = Math.floor(t.shiftRemaining / 60);
      const remSec = Math.floor(t.shiftRemaining % 60);
      this.hudClockText.setText(
        `${t.clockText}  |  ${remMin}:${String(remSec).padStart(2, "0")} LEFT`
      );
      const sg = this.hudSparklineGfx;
      sg.clear();
      sg.fillStyle(988970, 0.9);
      sg.fillRoundedRect(h.sparkX, h.sparkY, h.sparkW, h.sparkH, 5);
      sg.lineStyle(1, 3359061, 1);
      sg.strokeRoundedRect(h.sparkX, h.sparkY, h.sparkW, h.sparkH, 5);
      const samples = 24;
      sg.lineStyle(2, 16096779, 0.85);
      sg.beginPath();
      for (let i = 0; i <= samples; i++) {
        const frac = i / samples;
        const d = this.sim.sampleDemandCurve(frac * t.shiftDuration);
        const sx = h.sparkX + 4 + frac * (h.sparkW - 8);
        const sy = h.sparkY + h.sparkH - 4 - (d - 35) / 115 * (h.sparkH - 8);
        if (i === 0) sg.moveTo(sx, sy);
        else sg.lineTo(sx, sy);
      }
      sg.strokePath();
      const nowFrac = t.shiftElapsed / t.shiftDuration;
      const nowX = h.sparkX + 4 + nowFrac * (h.sparkW - 8);
      const nowY = h.sparkY + h.sparkH - 4 - (t.demandMw - 35) / 115 * (h.sparkH - 8);
      sg.fillStyle(3718648, 1);
      sg.fillCircle(nowX, nowY, 4);
      this.hudScoreText.setText(`SCORE: ${Math.round(t.score)}`);
      this.hudEffText.setText(`EFF: ${t.efficiencyPct}%`).setColor(t.efficiencyPct >= 82 ? "#34d399" : t.efficiencyPct >= 60 ? "#fbbf24" : "#f87171");
    }
    renderBanner() {
      const msg = this.sim.statusBanner;
      if (!msg || this.sim.screen !== "playing") {
        this.bannerContainer.setVisible(false);
        return;
      }
      this.bannerContainer.setVisible(true);
      this.bannerText.setText(msg);
      const padW = Math.min(this.hudLayout.width - 32, this.bannerText.width + 32);
      const padH = 30;
      this.bannerBg.clear();
      this.bannerBg.fillStyle(988970, 0.92);
      this.bannerBg.fillRoundedRect(-padW / 2, -padH / 2, padW, padH, 8);
      this.bannerBg.lineStyle(2, 16096779, 0.9);
      this.bannerBg.strokeRoundedRect(-padW / 2, -padH / 2, padW, padH, 8);
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 45 + Math.random() * 110;
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd - 20,
          life: 0.45 + Math.random() * 0.25,
          maxLife: 0.7,
          color,
          radius: 3 + Math.random() * 3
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
    renderParticles() {
      const g = this.fxGfx;
      g.clear();
      for (const p of this.particles) {
        const alpha = Math.max(0, p.life / p.maxLife);
        g.fillStyle(p.color, alpha);
        g.fillCircle(p.x, p.y, p.radius * alpha);
      }
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#101926",
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER,
      width: "100%",
      height: "100%"
    },
    scene: [BootScene, GridScene]
  };
  var game = new import_phaser3.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXRhMGdKci9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvR3JpZFNjZW5lLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2F1ZGlvLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL2dyaWRTaW0udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgR3JpZFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR3JpZFNjZW5lJztcblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTAxOTI2JyxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgfSxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgd2lkdGg6ICcxMDAlJyxcbiAgICBoZWlnaHQ6ICcxMDAlJyxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIEdyaWRTY2VuZV0sXG59O1xuXG5jb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgY2xlYW5seVxuZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59KTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmFsbGV5X2JhY2tkcm9wJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy92YWxsZXlfYmFja2Ryb3AucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0dXJiaW5lX3JvdG9yJywgJ2Fzc2V0cy9zcHJpdGVzL3R1cmJpbmVfcm90b3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3BwZXJfY29pbCcsICdhc3NldHMvc3ByaXRlcy9jb3BwZXJfY29pbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyYW5zZm9ybWVyX3VuaXQnLCAnYXNzZXRzL3Nwcml0ZXMvdHJhbnNmb3JtZXJfdW5pdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyYW5zbWlzc2lvbl90b3dlcicsICdhc3NldHMvc3ByaXRlcy90cmFuc21pc3Npb25fdG93ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdmbG9hdGluZ19sb2cnLCAnYXNzZXRzL3Nwcml0ZXMvZmxvYXRpbmdfbG9nLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndG93bl92aWxsYWdlJywgJ2Fzc2V0cy9zcHJpdGVzL3Rvd25fdmlsbGFnZS5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzdGFydEdyaWQgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgnQm9vdFNjZW5lJykpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnR3JpZFNjZW5lJyk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSkudGhlbihzdGFydEdyaWQsIHN0YXJ0R3JpZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXJ0R3JpZCgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdyaWRBdWRpbyB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgR3JpZFNpbXVsYXRpb24sIFNURVBfRE9XTl9ERU5PTVMsIFNURVBfVVBfUkFUSU9TIH0gZnJvbSAnLi4vc3lzdGVtcy9ncmlkU2ltJztcbmltcG9ydCB7IGhhcHRpY1RhcCwgaXNDb2Fyc2VQb2ludGVyLCBsb2FkUHJvZ3Jlc3MsIHNhdmVQcm9ncmVzcyB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgQnJlYWtlcklkLCBTYXZlZFByb2dyZXNzIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBXT1JMRF9XID0gMTQwMDtcbmNvbnN0IFdPUkxEX0ggPSA3NjA7XG5cbi8vIEtleSB3b3JsZCBjb29yZGluYXRlcyAoaW5zaWRlIDE0MDB4NzYwIHdvcmxkUm9vdClcbmNvbnN0IFRVUkJJTkVfUE9TOiBSZWFkb25seUFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXG4gIHsgeDogMzU2LCB5OiAzNDIgfSxcbiAgeyB4OiAzNTYsIHk6IDUwNiB9LFxuXTtcbmNvbnN0IFNURVBfVVBfUE9TID0geyB4OiA2MzIsIHk6IDQ1NCB9O1xuY29uc3QgVE9XRVIxX1BPUyA9IHsgeDogNzkwLCB5OiA0MzIgfTtcbmNvbnN0IFRPV0VSMl9QT1MgPSB7IHg6IDk2MCwgeTogNDMyIH07XG5jb25zdCBTVEVQX0RPV05fUE9TID0geyB4OiAxMTA0LCB5OiA0NTggfTtcbmNvbnN0IFRPV05fUE9TID0geyB4OiAxMjg2LCB5OiA0NjggfTtcblxuY29uc3QgQlJFQUtFUl9QT1M6IFJlY29yZDxCcmVha2VySWQsIHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSB7XG4gIGdlbjogeyB4OiA1MTQsIHk6IDQyNCB9LFxuICBsaW5lOiB7IHg6IDYzMiwgeTogMzI2IH0sXG4gIHRvd246IHsgeDogMTEwNCwgeTogMzMyIH0sXG59O1xuXG5pbnRlcmZhY2UgSW50ZXJhY3RpdmVCdXR0b24ge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3VibGFiZWw/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBMb2dWaXN1YWwge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0YWc6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHcmlkU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNpbSE6IEdyaWRTaW11bGF0aW9uO1xuICBwcml2YXRlIGF1ZGlvITogR3JpZEF1ZGlvO1xuICBwcml2YXRlIHByb2dyZXNzOiBTYXZlZFByb2dyZXNzID0geyBiZXN0U2NvcmU6IDAsIGJlc3RFZmZpY2llbmN5OiAwLCBzaGlmdHNDb21wbGV0ZWQ6IDAgfTtcblxuICAvLyBCYWNrZHJvcCAmIHJlc3BvbnNpdmUgd29ybGQgcm9vdFxuICBwcml2YXRlIGJhY2tkcm9wITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGR1c2tPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB3b3JsZFJvb3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIER5bmFtaWMgd29ybGQgZ3JhcGhpY3NcbiAgcHJpdmF0ZSBkYW1TdHJ1Y3R1cmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2F0ZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmx1eEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwb3dlckxpbmVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdG93bkdsb3dHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgLy8gU3ByaXRlc1xuICBwcml2YXRlIGNvaWxTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHJvdG9yU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBzdGVwVXBTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RlcERvd25TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdG93ZXJTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHRvd25TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgLy8gRHluYW1pYyBsb2dzIG1hcFxuICBwcml2YXRlIGxvZ1Zpc3VhbHMgPSBuZXcgTWFwPG51bWJlciwgTG9nVmlzdWFsPigpO1xuICBwcml2YXRlIHBhcnRpY2xlczogRmxvYXRpbmdQYXJ0aWNsZVtdID0gW107XG5cbiAgLy8gSW4td29ybGQgY29udHJvbHMgJiBsYWJlbHNcbiAgcHJpdmF0ZSBtYWduZXRCdXR0b25zOiBJbnRlcmFjdGl2ZUJ1dHRvbltdID0gW107XG4gIHByaXZhdGUgdHVyYmluZVJlYWRvdXRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgYnJlYWtlckJ1dHRvbnMhOiBSZWNvcmQ8QnJlYWtlcklkLCBJbnRlcmFjdGl2ZUJ1dHRvbj47XG4gIHByaXZhdGUgc3RlcFVwUmF0aW9UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RlcFVwVm9sdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGVwRG93blJhdGlvVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0ZXBEb3duVm9sdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmYXJhZGF5UGxhdGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGluZUxvc3NUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsaW5lTG9zc1ZhbHVlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxpbmVMb3NzUGxhdGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdG93blN0YXR1c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBTY3JlZW4tc3BhY2UgVG9wIEhVRFxuICBwcml2YXRlIGh1ZFJvb3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZEJnR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZERlbWFuZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWREZWxpdmVyZWRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU3RhYmlsaXR5TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRTdGFiaWxpdHlCYXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHVkQ2xvY2tUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU2hpZnRTdWJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU3BhcmtsaW5lR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZEVmZlRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuITogSW50ZXJhY3RpdmVCdXR0b247XG4gIHByaXZhdGUgcGF1c2VCdG4hOiBJbnRlcmFjdGl2ZUJ1dHRvbjtcblxuICAvLyBTdGF0dXMgYmFubmVyXG4gIHByaXZhdGUgYmFubmVyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBiYW5uZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gT3ZlcmxheXMgKFRpdGxlLCBQYXVzZSwgVmljdG9yeSAvIEdhbWVPdmVyKVxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZW5kT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZW5kVGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZW5kU3VtbWFyeVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmRHcmFkZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwYXVzZU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEFuaW1hdGlvbiBhY2N1bXVsYXRvcnNcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG4gIHByaXZhdGUgaHVkTGF5b3V0ID0ge1xuICAgIHdpZHRoOiAxMjgwLFxuICAgIGhlaWdodDogNzIwLFxuICAgIGNvbXBhY3Q6IGZhbHNlLFxuICAgIGJhckhlaWdodDogNzQsXG4gICAgc3RhYlg6IDIwLFxuICAgIHN0YWJZOiA0OCxcbiAgICBzdGFiVzogMjQwLFxuICAgIHNwYXJrWDogNTIwLFxuICAgIHNwYXJrWTogMTYsXG4gICAgc3BhcmtXOiAyMjAsXG4gICAgc3BhcmtIOiA0NixcbiAgfTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0dyaWRTY2VuZScgfSk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5hbmltVGltZSA9IDA7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmxvZ1Zpc3VhbHMuY2xlYXIoKTtcbiAgICB0aGlzLmNvaWxTcHJpdGVzID0gW107XG4gICAgdGhpcy5yb3RvclNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLnRvd2VyU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMubWFnbmV0QnV0dG9ucyA9IFtdO1xuICAgIHRoaXMudHVyYmluZVJlYWRvdXRzID0gW107XG5cbiAgICB0aGlzLmF1ZGlvID0gbmV3IEdyaWRBdWRpbygpO1xuXG4gICAgdGhpcy5zaW0gPSBuZXcgR3JpZFNpbXVsYXRpb24oe1xuICAgICAgb25CcmVha2VyVHJpcDogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JyZWFrZXJfdHJpcCcpO1xuICAgICAgICBoYXB0aWNUYXAoMzApO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNjAsIDAuMDA0KTtcbiAgICAgIH0sXG4gICAgICBvbkxvZ0phbTogKGxhbmUpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdhbGFybScpO1xuICAgICAgICBoYXB0aWNUYXAoMjApO1xuICAgICAgICBjb25zdCBwb3MgPSBUVVJCSU5FX1BPU1tsYW5lXTtcbiAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHBvcy54IC0gMTA1LCBwb3MueSwgMHg3ZGQzZmMsIDEwKTtcbiAgICAgIH0sXG4gICAgICBvbkJsYWNrb3V0V2FybmluZzogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2FsYXJtJyk7XG4gICAgICB9LFxuICAgICAgb25TaGlmdEVuZDogKHZpY3RvcnkpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KHZpY3RvcnkgPyAndmljdG9yeScgOiAnYnJlYWtlcl90cmlwJyk7XG4gICAgICAgIHRoaXMuaGFuZGxlU2hpZnRFbmQodmljdG9yeSk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMuc2ltLnJlc2V0Rm9yTmV3U2hpZnQoZmFsc2UpO1xuXG4gICAgdm9pZCBsb2FkUHJvZ3Jlc3MoKS50aGVuKChwKSA9PiB7XG4gICAgICB0aGlzLnByb2dyZXNzID0gcDtcbiAgICB9KTtcblxuICAgIC8vIDEuIFNjZW5pYyBCYWNrZHJvcCAoc2NyZWVuLXNwYWNlLCBjb3Zlci1zY2FsZWQgaW4gbGF5b3V0KVxuICAgIHRoaXMuYmFja2Ryb3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndmFsbGV5X2JhY2tkcm9wJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmR1c2tPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNzIwLCAweDA3MTAyMCwgMC4xNClcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgxKTtcblxuICAgIC8vIDIuIFdvcmxkIENyb3NzLVNlY3Rpb24gUm9vdFxuICAgIHRoaXMud29ybGRSb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpO1xuICAgIHRoaXMuYnVpbGRXb3JsZFNjZW5lKCk7XG5cbiAgICAvLyAzLiBTY3JlZW4tU3BhY2UgVG9wIEhVRCAmIEJhbm5lclxuICAgIHRoaXMuaHVkUm9vdCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0MCk7XG4gICAgdGhpcy5idWlsZFRvcEh1ZCgpO1xuICAgIHRoaXMuYnVpbGRCYW5uZXIoKTtcblxuICAgIC8vIDQuIFRpdGxlLCBQYXVzZSwgYW5kIEVuZC1vZi1TaGlmdCBPdmVybGF5c1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmJ1aWxkUGF1c2VPdmVybGF5KCk7XG4gICAgdGhpcy5idWlsZEVuZE92ZXJsYXkoKTtcblxuICAgIC8vIDUuIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuc2V0dXBLZXlib2FyZCgpO1xuXG4gICAgLy8gNi4gUmVzcG9uc2l2ZSBsYXlvdXQgKyByZXNpemUgc3Vic2NyaXB0aW9uXG4gICAgdGhpcy5sYXlvdXRBbGwodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgICB0aGlzLmF1ZGlvLnVwZGF0ZVR1cmJpbmVIdW0oMCwgZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgLy8gNy4gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSZXNpemUoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dEFsbChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3luY1N0YXRlID0gKCkgPT4ge1xuICAgICAgY29uc3QgdCA9IHRoaXMuc2ltLnRlbGVtZXRyeTtcbiAgICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHRoaXMuc2ltLnNjcmVlbjtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gTWF0aC5yb3VuZCh0LnNjb3JlKTtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxpdmVzID0gTWF0aC5jZWlsKHQuc3RhYmlsaXR5IC8gMjUpO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0ge1xuICAgICAgICBzdGFiaWxpdHk6IE1hdGgucm91bmQodC5zdGFiaWxpdHkpLFxuICAgICAgICBkZWxpdmVyZWRNdzogTnVtYmVyKHQuZGVsaXZlcmVkTXcudG9GaXhlZCgxKSksXG4gICAgICAgIGRlbWFuZE13OiBOdW1iZXIodC5kZW1hbmRNdy50b0ZpeGVkKDEpKSxcbiAgICAgICAgc3RlcFVwUmF0aW86IHQuc3RlcFVwUmF0aW8sXG4gICAgICAgIHN0ZXBEb3duRGVub206IHQuc3RlcERvd25EZW5vbSxcbiAgICAgICAgbGluZUxvc3NNdzogTnVtYmVyKHQubGluZUxvc3NNdy50b0ZpeGVkKDEpKSxcbiAgICAgICAgc2hpZnRSZW1haW5pbmc6IE51bWJlcih0LnNoaWZ0UmVtYWluaW5nLnRvRml4ZWQoMSkpLFxuICAgICAgfTtcbiAgICB9O1xuXG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2ltLnNjcmVlbixcbiAgICAgICAgc2NvcmU6IDAsXG4gICAgICAgIGxpdmVzOiA0LFxuICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICBzdGFiaWxpdHk6IDEwMCxcbiAgICAgICAgICBkZWxpdmVyZWRNdzogNzEuMixcbiAgICAgICAgICBkZW1hbmRNdzogNDgsXG4gICAgICAgICAgc3RlcFVwUmF0aW86IDUsXG4gICAgICAgICAgc3RlcERvd25EZW5vbTogNSxcbiAgICAgICAgICBsaW5lTG9zc013OiA0NC44LFxuICAgICAgICAgIHNoaWZ0UmVtYWluaW5nOiAxMjAsXG4gICAgICAgIH0sXG4gICAgICB9LFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnNpbS5zdGVwKHN0ZXBEdCk7XG4gICAgICAgICAgdGhpcy5hbmltVGltZSArPSBzdGVwRHQ7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZW5kZXJEeW5hbWljRnJhbWUoMC4wMTYpO1xuICAgICAgICBzeW5jU3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLnNpbS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMucGF1c2VPdmVybGF5LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zaW0ucGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHRoaXMucGF1c2VPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfSxcbiAgICB9O1xuICAgIHN5bmNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdvcmxkU2NlbmUoKTogdm9pZCB7XG4gICAgLy8gTGF5ZXJlZCBncmFwaGljcyBpbnNpZGUgd29ybGRSb290XG4gICAgdGhpcy53YXRlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kYW1TdHJ1Y3R1cmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZmx1eEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5wb3dlckxpbmVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudG93bkdsb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy53b3JsZFJvb3QuYWRkKFt0aGlzLndhdGVyR2Z4LCB0aGlzLmRhbVN0cnVjdHVyZUdmeCwgdGhpcy5mbHV4R2Z4XSk7XG5cbiAgICAvLyBEcmF3IHN0YXRpYyBjb25jcmV0ZSBkYW0gY3V0YXdheSBhcmNoaXRlY3R1cmVcbiAgICB0aGlzLmRyYXdEYW1BcmNoaXRlY3R1cmUoKTtcblxuICAgIC8vIFR1cmJpbmVzIChjb3BwZXJfY29pbCArIHNwaW5uaW5nIHR1cmJpbmVfcm90b3IpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgIGNvbnN0IHBvcyA9IFRVUkJJTkVfUE9TW2ldO1xuICAgICAgY29uc3QgY29pbCA9IHRoaXMuYWRkLmltYWdlKHBvcy54LCBwb3MueSwgJ2NvcHBlcl9jb2lsJykuc2V0U2NhbGUoMC40Nik7XG4gICAgICBjb25zdCByb3RvciA9IHRoaXMuYWRkLmltYWdlKHBvcy54LCBwb3MueSwgJ3R1cmJpbmVfcm90b3InKS5zZXRTY2FsZSgwLjM2KTtcbiAgICAgIHRoaXMuY29pbFNwcml0ZXMucHVzaChjb2lsKTtcbiAgICAgIHRoaXMucm90b3JTcHJpdGVzLnB1c2gocm90b3IpO1xuICAgICAgdGhpcy53b3JsZFJvb3QuYWRkKFtjb2lsLCByb3Rvcl0pO1xuXG4gICAgICAvLyBJbnRlcmFjdGl2ZSBFbGVjdHJvbWFnbmV0IFN3aXRjaCByaWdodCBiZXNpZGUgdHVyYmluZVxuICAgICAgY29uc3QgbWFnQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oXG4gICAgICAgIHBvcy54ICsgMTAyLFxuICAgICAgICBwb3MueSAtIDQsXG4gICAgICAgIDk2LFxuICAgICAgICA1MCxcbiAgICAgICAgYE1BRyAke2kgPT09IDAgPyAnQScgOiAnQid9YCxcbiAgICAgICAgJzEuMCBUJyxcbiAgICAgICAgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgICAgICB0aGlzLnNpbS5jeWNsZU1hZ25ldChpIGFzIDAgfCAxKTtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ21hZ25ldCcpO1xuICAgICAgICAgIGhhcHRpY1RhcCgxMik7XG4gICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHBvcy54LCBwb3MueSwgMHgzOGJkZjgsIDgpO1xuICAgICAgICB9XG4gICAgICApO1xuICAgICAgdGhpcy5tYWduZXRCdXR0b25zLnB1c2gobWFnQnRuKTtcbiAgICAgIHRoaXMud29ybGRSb290LmFkZChtYWdCdG4uY29udGFpbmVyKTtcblxuICAgICAgLy8gTGl2ZSBGYXJhZGF5IHJlYWRvdXQgYmVuZWF0aCBlYWNoIHR1cmJpbmVcbiAgICAgIGNvbnN0IHJlYWRvdXQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChwb3MueCArIDEwLCBwb3MueSArIDY2LCAnMzAwIFJQTSB8IFx1MDM5NFx1MDNBNi9cdTAzOTR0IDEyLjAgfCAxMmtWJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNlMmU4ZjAnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwZjE3MmFjYycsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA1LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgdGhpcy50dXJiaW5lUmVhZG91dHMucHVzaChyZWFkb3V0KTtcbiAgICAgIHRoaXMud29ybGRSb290LmFkZChyZWFkb3V0KTtcbiAgICB9XG5cbiAgICAvLyBGYXJhZGF5J3MgTGF3IExpdmUgRm9ybXVsYSBQbGF0ZSBhdCBib3R0b20gb2YgZGFtXG4gICAgY29uc3QgZmFyYWRheUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBmYXJhZGF5QmcuZmlsbFN0eWxlKDB4MGIxMzIyLCAwLjkpO1xuICAgIGZhcmFkYXlCZy5maWxsUm91bmRlZFJlY3QoMjU2LCA2MTYsIDI2NiwgNjYsIDEwKTtcbiAgICBmYXJhZGF5QmcubGluZVN0eWxlKDIsIDB4ZjU5ZTBiLCAwLjg1KTtcbiAgICBmYXJhZGF5Qmcuc3Ryb2tlUm91bmRlZFJlY3QoMjU2LCA2MTYsIDI2NiwgNjYsIDEwKTtcbiAgICB0aGlzLndvcmxkUm9vdC5hZGQoZmFyYWRheUJnKTtcblxuICAgIGNvbnN0IGZhcmFkYXlUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgzODksIDYzMiwgJ0ZBUkFEQVkgSU5EVUNUSU9OOiBcdTAzQjUgPSAtTiBcdTAzOTRcdTAzQTYvXHUwMzk0dCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5mYXJhZGF5UGxhdGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDM4OSwgNjU4LCAnVl9nZW46IDEyLjAga1YgIHwgIFBfZ2VuOiAxMTYgTVcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMud29ybGRSb290LmFkZChbZmFyYWRheVRpdGxlLCB0aGlzLmZhcmFkYXlQbGF0ZVRleHRdKTtcblxuICAgIC8vIFN0ZXAtVXAgVHJhbnNmb3JtZXIgU3Vic3RhdGlvblxuICAgIHRoaXMuc3RlcFVwU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShTVEVQX1VQX1BPUy54LCBTVEVQX1VQX1BPUy55LCAndHJhbnNmb3JtZXJfdW5pdCcpXG4gICAgICAuc2V0U2NhbGUoMC41NCk7XG4gICAgdGhpcy53b3JsZFJvb3QuYWRkKHRoaXMuc3RlcFVwU3ByaXRlKTtcbiAgICB0aGlzLmJ1aWxkVHJhbnNmb3JtZXJDb250cm9scyhcbiAgICAgIFNURVBfVVBfUE9TLngsXG4gICAgICA1NzIsXG4gICAgICAnU1RFUC1VUCAoTlx1MjA4Mi9OXHUyMDgxKScsXG4gICAgICAoKSA9PiB0aGlzLm9uQWRqdXN0U3RlcFVwKC0xKSxcbiAgICAgICgpID0+IHRoaXMub25BZGp1c3RTdGVwVXAoMSksXG4gICAgICB0cnVlXG4gICAgKTtcblxuICAgIC8vIFRyYW5zbWlzc2lvbiBUb3dlcnNcbiAgICBjb25zdCB0MSA9IHRoaXMuYWRkLmltYWdlKFRPV0VSMV9QT1MueCwgVE9XRVIxX1BPUy55LCAndHJhbnNtaXNzaW9uX3Rvd2VyJykuc2V0U2NhbGUoMC42Mik7XG4gICAgY29uc3QgdDIgPSB0aGlzLmFkZC5pbWFnZShUT1dFUjJfUE9TLngsIFRPV0VSMl9QT1MueSwgJ3RyYW5zbWlzc2lvbl90b3dlcicpLnNldFNjYWxlKDAuNjIpO1xuICAgIHRoaXMudG93ZXJTcHJpdGVzLnB1c2godDEsIHQyKTtcbiAgICB0aGlzLndvcmxkUm9vdC5hZGQoW3QxLCB0Ml0pO1xuXG4gICAgLy8gU3RlcC1Eb3duIFRyYW5zZm9ybWVyIFN1YnN0YXRpb25cbiAgICB0aGlzLnN0ZXBEb3duU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShTVEVQX0RPV05fUE9TLngsIFNURVBfRE9XTl9QT1MueSwgJ3RyYW5zZm9ybWVyX3VuaXQnKVxuICAgICAgLnNldFNjYWxlKDAuNTIpO1xuICAgIHRoaXMud29ybGRSb290LmFkZCh0aGlzLnN0ZXBEb3duU3ByaXRlKTtcbiAgICB0aGlzLmJ1aWxkVHJhbnNmb3JtZXJDb250cm9scyhcbiAgICAgIFNURVBfRE9XTl9QT1MueCxcbiAgICAgIDU3MixcbiAgICAgICdTVEVQLURPV04gKE5cdTIwODIvTlx1MjA4MSknLFxuICAgICAgKCkgPT4gdGhpcy5vbkFkanVzdFN0ZXBEb3duKC0xKSxcbiAgICAgICgpID0+IHRoaXMub25BZGp1c3RTdGVwRG93bigxKSxcbiAgICAgIGZhbHNlXG4gICAgKTtcblxuICAgIC8vIE1vdW50YWluIFZhbGxleSBUb3duXG4gICAgdGhpcy50b3duU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoVE9XTl9QT1MueCwgVE9XTl9QT1MueSwgJ3Rvd25fdmlsbGFnZScpLnNldFNjYWxlKDAuNTYpO1xuICAgIHRoaXMud29ybGRSb290LmFkZChbdGhpcy50b3duU3ByaXRlLCB0aGlzLnRvd25HbG93R2Z4XSk7XG5cbiAgICAvLyBUb3duIHN0YXR1cyBwbGF0ZVxuICAgIGNvbnN0IHRvd25QbGF0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdG93blBsYXRlLmZpbGxTdHlsZSgweDBiMTMyMiwgMC44OCk7XG4gICAgdG93blBsYXRlLmZpbGxSb3VuZGVkUmVjdChUT1dOX1BPUy54IC0gOTQsIDU1NCwgMTg4LCA1NiwgMTApO1xuICAgIHRvd25QbGF0ZS5saW5lU3R5bGUoMiwgMHg2NDc0OGIsIDAuNzUpO1xuICAgIHRvd25QbGF0ZS5zdHJva2VSb3VuZGVkUmVjdChUT1dOX1BPUy54IC0gOTQsIDU1NCwgMTg4LCA1NiwgMTApO1xuICAgIHRoaXMud29ybGRSb290LmFkZCh0b3duUGxhdGUpO1xuXG4gICAgY29uc3QgdG93bkhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChUT1dOX1BPUy54LCA1NzAsICdWQUxMRVkgSE9NRVMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMudG93blN0YXR1c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoVE9XTl9QT1MueCwgNTkyLCAnMTAwJSBQT1dFUkVEJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMzRkMzk5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLndvcmxkUm9vdC5hZGQoW3Rvd25IZWFkZXIsIHRoaXMudG93blN0YXR1c1RleHRdKTtcblxuICAgIC8vIFBvd2VyIGxpbmVzIGRyYXduIG92ZXIgdG93ZXJzICYgdHJhbnNmb3JtZXJzXG4gICAgdGhpcy53b3JsZFJvb3QuYWRkKHRoaXMucG93ZXJMaW5lR2Z4KTtcblxuICAgIC8vIEZsb2F0aW5nIElcdTAwQjJSIExpbmUgTG9zcyBUZWxlbWV0cnkgQmFkZ2UgY2VudGVyZWQgYWJvdmUgdmFsbGV5IHNwYW5cbiAgICB0aGlzLmxpbmVMb3NzUGxhdGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMud29ybGRSb290LmFkZCh0aGlzLmxpbmVMb3NzUGxhdGVHZngpO1xuICAgIHRoaXMubGluZUxvc3NUaXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoODc1LCAyMTgsICdISUdILVZPTFRBR0UgTElORSAgfCAgSVx1MDBCMlIgSEVBVCBMT1NTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmJiZjI0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmxpbmVMb3NzVmFsdWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDg3NSwgMjQ0LCAnNjAga1YgIHwgIDE5MzMgQSAgfCAgLTQ0LjggTVcgTE9TUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy53b3JsZFJvb3QuYWRkKFt0aGlzLmxpbmVMb3NzVGl0bGVUZXh0LCB0aGlzLmxpbmVMb3NzVmFsdWVUZXh0XSk7XG5cbiAgICAvLyAzIEludGVyYWN0aXZlIENpcmN1aXQgQnJlYWtlcnMgKEdFTiwgTElORSwgVE9XTilcbiAgICB0aGlzLmJyZWFrZXJCdXR0b25zID0ge1xuICAgICAgZ2VuOiB0aGlzLmNyZWF0ZUJyZWFrZXJDb250cm9sKCdnZW4nKSxcbiAgICAgIGxpbmU6IHRoaXMuY3JlYXRlQnJlYWtlckNvbnRyb2woJ2xpbmUnKSxcbiAgICAgIHRvd246IHRoaXMuY3JlYXRlQnJlYWtlckNvbnRyb2woJ3Rvd24nKSxcbiAgICB9O1xuICAgIHRoaXMud29ybGRSb290LmFkZChbXG4gICAgICB0aGlzLmJyZWFrZXJCdXR0b25zLmdlbi5jb250YWluZXIsXG4gICAgICB0aGlzLmJyZWFrZXJCdXR0b25zLmxpbmUuY29udGFpbmVyLFxuICAgICAgdGhpcy5icmVha2VyQnV0dG9ucy50b3duLmNvbnRhaW5lcixcbiAgICBdKTtcblxuICAgIC8vIFBhcnRpY2xlIEZYIGxheWVyIG9uIHRvcCBvZiB3b3JsZFxuICAgIHRoaXMud29ybGRSb290LmFkZCh0aGlzLmZ4R2Z4KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RhbUFyY2hpdGVjdHVyZSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5kYW1TdHJ1Y3R1cmVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gVmFsbGV5IHRlcnJhaW4gZ3JvdW5kIHN0cmlwIGJlbmVhdGggc3Vic3RhdGlvbiwgdG93ZXJzLCBhbmQgdG93blxuICAgIGcuZmlsbFN0eWxlKDB4MWUyOTNiLCAwLjg1KTtcbiAgICBnLmZpbGxSZWN0KDUyMCwgNTIwLCA4ODAsIDI0MCk7XG4gICAgZy5maWxsU3R5bGUoMHgyNzM2NDcsIDAuOTIpO1xuICAgIGcuZmlsbFJlY3QoNTIwLCA1MTQsIDg4MCwgMTIpO1xuXG4gICAgLy8gQ29uY3JldGUgc3Vic3RhdGlvbiBwYWRzXG4gICAgZy5maWxsU3R5bGUoMHg0NzU1NjksIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KFNURVBfVVBfUE9TLnggLSA4MiwgNTEyLCAxNjQsIDE4LCA0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChTVEVQX0RPV05fUE9TLnggLSA4MiwgNTEyLCAxNjQsIDE4LCA0KTtcblxuICAgIC8vIE1haW4gQ29uY3JldGUgRGFtIFdhbGwgQ3Jvc3MtU2VjdGlvbiAoeDogMjM1Li41MzUsIHk6IDIxMC4uNzAwKVxuICAgIGcuZmlsbFN0eWxlKDB4NjQ3NDhiLCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKDIzOCwgMjEwKTtcbiAgICBnLmxpbmVUbyg0NDUsIDIxMCk7XG4gICAgZy5saW5lVG8oNTQyLCA0NjUpO1xuICAgIGcubGluZVRvKDU0MiwgNzAwKTtcbiAgICBnLmxpbmVUbygyMzgsIDcwMCk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBDb25jcmV0ZSBiZXZlbCBzaGFkaW5nICYgc3RydWN0dXJhbCByaWJzXG4gICAgZy5maWxsU3R5bGUoMHg0NzU1NjksIDAuOSk7XG4gICAgZy5maWxsUmVjdCgyMzgsIDIxMCwgMjAsIDQ5MCk7XG4gICAgZy5saW5lU3R5bGUoMywgMHgxZTI5M2IsIDAuOTUpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oMjM4LCAyMTApO1xuICAgIGcubGluZVRvKDQ0NSwgMjEwKTtcbiAgICBnLmxpbmVUbyg1NDIsIDQ2NSk7XG4gICAgZy5saW5lVG8oNTQyLCA3MDApO1xuICAgIGcubGluZVRvKDIzOCwgNzAwKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gQ3V0YXdheSBUdXJiaW5lIEhhbGwgQ2F2ZXJuIChkYXJrIGludGVyaW9yIGJlaGluZCBjb2lscylcbiAgICBnLmZpbGxTdHlsZSgweDE3MjEzMywgMC45Nik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoMjcyLCAyNjQsIDI0MCwgMzM2LCAxNCk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHg5NGEzYjgsIDAuNik7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgyNzIsIDI2NCwgMjQwLCAzMzYsIDE0KTtcblxuICAgIC8vIFBlbnN0b2NrIGludGFrZSB0dW5uZWxzIChmcm9tIHJlc2Vydm9pciB4PTIyOCBpbnRvIHR1cmJpbmVzKVxuICAgIGZvciAoY29uc3QgcG9zIG9mIFRVUkJJTkVfUE9TKSB7XG4gICAgICBnLmZpbGxTdHlsZSgweDBmMTcyYSwgMSk7XG4gICAgICBnLmZpbGxSZWN0KDIyOCwgcG9zLnkgLSAyNiwgNzgsIDUyKTtcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4MzM0MTU1LCAxKTtcbiAgICAgIGcuc3Ryb2tlUmVjdCgyMjgsIHBvcy55IC0gMjYsIDc4LCA1Mik7XG5cbiAgICAgIC8vIEludGFrZSBzdGVlbCB0cmFzaC1yYWNrIGJhcnNcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4OTRhM2I4LCAwLjkpO1xuICAgICAgZm9yIChsZXQgYmFyWSA9IHBvcy55IC0gMjA7IGJhclkgPD0gcG9zLnkgKyAyMDsgYmFyWSArPSAxMCkge1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKDIzMiwgYmFyWSwgMjQ2LCBiYXJZKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEYW0gaGVhZGVyIGxhYmVsXG4gICAgY29uc3QgZGFtTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMzQ1LCAyMzIsICdIWURSTyBEQU0gQ1VUQVdBWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2YxZjVmOScsXG4gICAgICAgIHN0cm9rZTogJyMwZjE3MmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgcmVzTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTE4LCAyMjYsICdNT1VOVEFJTiBSRVNFUlZPSVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNiYWU2ZmQnLFxuICAgICAgICBzdHJva2U6ICcjMGYxNzJhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMud29ybGRSb290LmFkZChbZGFtTGFiZWwsIHJlc0xhYmVsXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVHJhbnNmb3JtZXJDb250cm9scyhcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgdGl0bGU6IHN0cmluZyxcbiAgICBvbkRlYzogKCkgPT4gdm9pZCxcbiAgICBvbkluYzogKCkgPT4gdm9pZCxcbiAgICBpc1N0ZXBVcDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjYXJkVyA9IDE3NjtcbiAgICBjb25zdCBjYXJkSCA9IDkyO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgwYjEzMjIsIDAuOTIpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTApO1xuICAgIGJnLmxpbmVTdHlsZSgyLCBpc1N0ZXBVcCA/IDB4MzhiZGY4IDogMHgzNGQzOTksIDAuOCk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDEwKTtcbiAgICB0aGlzLndvcmxkUm9vdC5hZGQoYmcpO1xuXG4gICAgY29uc3QgaGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIDMwLCB0aXRsZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IGlzU3RlcFVwID8gJyM3ZGQzZmMnIDogJyM2ZWU3YjcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgcmF0aW9UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIDIsIGlzU3RlcFVwID8gJzVcdTAwRDcnIDogJzEvNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCB2b2x0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgKyAyOSwgaXNTdGVwVXAgPyAnTElORTogNjAga1YnIDogJ1RPV046IDEyLjAga1YnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNlMmU4ZjAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgZGVjQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oY3ggLSA1OCwgY3kgLSAyLCA0NCwgNDAsICdcdTIyMTInLCB1bmRlZmluZWQsIG9uRGVjKTtcbiAgICBjb25zdCBpbmNCdG4gPSB0aGlzLmNyZWF0ZUJ1dHRvbihjeCArIDU4LCBjeSAtIDIsIDQ0LCA0MCwgJysnLCB1bmRlZmluZWQsIG9uSW5jKTtcblxuICAgIHRoaXMud29ybGRSb290LmFkZChbaGVhZGVyLCByYXRpb1RleHQsIHZvbHRUZXh0LCBkZWNCdG4uY29udGFpbmVyLCBpbmNCdG4uY29udGFpbmVyXSk7XG5cbiAgICBpZiAoaXNTdGVwVXApIHtcbiAgICAgIHRoaXMuc3RlcFVwUmF0aW9UZXh0ID0gcmF0aW9UZXh0O1xuICAgICAgdGhpcy5zdGVwVXBWb2x0VGV4dCA9IHZvbHRUZXh0O1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0ZXBEb3duUmF0aW9UZXh0ID0gcmF0aW9UZXh0O1xuICAgICAgdGhpcy5zdGVwRG93blZvbHRUZXh0ID0gdm9sdFRleHQ7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVCcmVha2VyQ29udHJvbChpZDogQnJlYWtlcklkKTogSW50ZXJhY3RpdmVCdXR0b24ge1xuICAgIGNvbnN0IHBvcyA9IEJSRUFLRVJfUE9TW2lkXTtcbiAgICBjb25zdCBsYWJlbE1hcDogUmVjb3JkPEJyZWFrZXJJZCwgc3RyaW5nPiA9IHtcbiAgICAgIGdlbjogJ0dFTiBCUksnLFxuICAgICAgbGluZTogJ0xJTkUgQlJLJyxcbiAgICAgIHRvd246ICdUT1dOIEJSSycsXG4gICAgfTtcbiAgICByZXR1cm4gdGhpcy5jcmVhdGVCdXR0b24ocG9zLngsIHBvcy55LCA5MiwgNDYsIGxhYmVsTWFwW2lkXSwgJ0NMT1NFRCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgaWYgKHRoaXMuc2ltLnJlc2V0QnJlYWtlcihpZCkpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdicmVha2VyX3Jlc2V0Jyk7XG4gICAgICAgIGhhcHRpY1RhcCgxOCk7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdChwb3MueCwgcG9zLnksIDB4MzRkMzk5LCAxMik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9uQWRqdXN0U3RlcFVwKGRlbHRhOiAtMSB8IDEpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgaWYgKHRoaXMuc2ltLmFkanVzdFN0ZXBVcChkZWx0YSkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIGhhcHRpY1RhcCgxMCk7XG4gICAgICB0aGlzLnNwYXduQnVyc3QoU1RFUF9VUF9QT1MueCwgU1RFUF9VUF9QT1MueSAtIDUwLCAweDM4YmRmOCwgNik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvbkFkanVzdFN0ZXBEb3duKGRlbHRhOiAtMSB8IDEpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgaWYgKHRoaXMuc2ltLmFkanVzdFN0ZXBEb3duKGRlbHRhKSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgaGFwdGljVGFwKDEwKTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChTVEVQX0RPV05fUE9TLngsIFNURVBfRE9XTl9QT1MueSAtIDUwLCAweDM0ZDM5OSwgNik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3aWR0aDogbnVtYmVyLFxuICAgIGhlaWdodDogbnVtYmVyLFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICBzdWJ0ZXh0OiBzdHJpbmcgfCB1bmRlZmluZWQsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBJbnRlcmFjdGl2ZUJ1dHRvbiB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCBzdWJ0ZXh0ID8gLTggOiAwLCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBzdWJ0ZXh0ID8gJzEycHgnIDogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2JnLCBsYWJlbF0pO1xuXG4gICAgbGV0IHN1YmxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IHVuZGVmaW5lZDtcbiAgICBpZiAoc3VidGV4dCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBzdWJsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDEwLCBzdWJ0ZXh0LCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgY29udGFpbmVyLmFkZChzdWJsYWJlbCk7XG4gICAgfVxuXG4gICAgY29uc3QgYnRuOiBJbnRlcmFjdGl2ZUJ1dHRvbiA9IHsgY29udGFpbmVyLCBiZywgbGFiZWwsIHN1YmxhYmVsLCB3aWR0aCwgaGVpZ2h0IH07XG4gICAgdGhpcy5zdHlsZUJ1dHRvbihidG4sIDB4MWUyOTNiLCAweDQ3NTU2OSk7XG5cbiAgICBjb250YWluZXIuc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KTtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBjb250YWluZXIuc2V0U2NhbGUoMC45NCk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVydXAnLCAoKSA9PiBjb250YWluZXIuc2V0U2NhbGUoMSkpO1xuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcm91dCcsICgpID0+IGNvbnRhaW5lci5zZXRTY2FsZSgxKSk7XG5cbiAgICByZXR1cm4gYnRuO1xuICB9XG5cbiAgcHJpdmF0ZSBzdHlsZUJ1dHRvbihcbiAgICBidG46IEludGVyYWN0aXZlQnV0dG9uLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIHN0cm9rZUNvbG9yOiBudW1iZXIsXG4gICAgZmlsbEFscGhhID0gMC45NVxuICApOiB2b2lkIHtcbiAgICBidG4uYmcuY2xlYXIoKTtcbiAgICBidG4uYmcuZmlsbFN0eWxlKGZpbGxDb2xvciwgZmlsbEFscGhhKTtcbiAgICBidG4uYmcuZmlsbFJvdW5kZWRSZWN0KC1idG4ud2lkdGggLyAyLCAtYnRuLmhlaWdodCAvIDIsIGJ0bi53aWR0aCwgYnRuLmhlaWdodCwgOCk7XG4gICAgYnRuLmJnLmxpbmVTdHlsZSgyLCBzdHJva2VDb2xvciwgMSk7XG4gICAgYnRuLmJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idG4ud2lkdGggLyAyLCAtYnRuLmhlaWdodCAvIDIsIGJ0bi53aWR0aCwgYnRuLmhlaWdodCwgOCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVG9wSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaHVkU3RhYmlsaXR5QmFyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmh1ZFNwYXJrbGluZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmh1ZERlbWFuZFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdERU1BTkQ6IDQ4IE1XJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgfSk7XG4gICAgdGhpcy5odWREZWxpdmVyZWRUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnREVMSVZFUkVEOiA3MSBNVycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgIH0pO1xuICAgIHRoaXMuaHVkU3RhYmlsaXR5TGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdHUklEIFNUQUJJTElUWSAxMDAlJywge1xuICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZENsb2NrVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMTg6MDAgIHwgIDI6MDAgTEVGVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDApO1xuICAgIHRoaXMuaHVkU2hpZnRTdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQRUFLIEVWRU5JTkcgREVNQU5EIFdBVkUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcblxuICAgIHRoaXMuaHVkU2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQ09SRTogMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcbiAgICB0aGlzLmh1ZEVmZlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0VGRjogNjElJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuXG4gICAgdGhpcy5tdXRlQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oMCwgMCwgNDQsIDQ0LCAnU0ZYJywgdW5kZWZpbmVkLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuLmxhYmVsLnNldFRleHQobXV0ZWQgPyAnT0ZGJyA6ICdTRlgnKTtcbiAgICAgIHRoaXMubXV0ZUJ0bi5sYWJlbC5zZXRGb250U2l6ZSgxMyk7XG4gICAgICB0aGlzLnN0eWxlQnV0dG9uKHRoaXMubXV0ZUJ0biwgbXV0ZWQgPyAweDMzNDE1NSA6IDB4MWUyOTNiLCBtdXRlZCA/IDB4ZWY0NDQ0IDogMHgzOGJkZjgpO1xuICAgIH0pO1xuICAgIHRoaXMubXV0ZUJ0bi5sYWJlbC5zZXRGb250U2l6ZSgxMyk7XG5cbiAgICB0aGlzLnBhdXNlQnRuID0gdGhpcy5jcmVhdGVCdXR0b24oMCwgMCwgNDQsIDQ0LCAnSUknLCB1bmRlZmluZWQsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5zaW0ucGF1c2VkID0gIXRoaXMuc2ltLnBhdXNlZDtcbiAgICAgIHRoaXMucGF1c2VPdmVybGF5LnNldFZpc2libGUodGhpcy5zaW0ucGF1c2VkKTtcbiAgICB9KTtcbiAgICB0aGlzLnBhdXNlQnRuLmxhYmVsLnNldEZvbnRTaXplKDE1KTtcblxuICAgIHRoaXMuaHVkUm9vdC5hZGQoW1xuICAgICAgdGhpcy5odWRCZ0dmeCxcbiAgICAgIHRoaXMuaHVkU3RhYmlsaXR5QmFyR2Z4LFxuICAgICAgdGhpcy5odWRTcGFya2xpbmVHZngsXG4gICAgICB0aGlzLmh1ZERlbWFuZFRleHQsXG4gICAgICB0aGlzLmh1ZERlbGl2ZXJlZFRleHQsXG4gICAgICB0aGlzLmh1ZFN0YWJpbGl0eUxhYmVsLFxuICAgICAgdGhpcy5odWRDbG9ja1RleHQsXG4gICAgICB0aGlzLmh1ZFNoaWZ0U3ViVGV4dCxcbiAgICAgIHRoaXMuaHVkU2NvcmVUZXh0LFxuICAgICAgdGhpcy5odWRFZmZUZXh0LFxuICAgICAgdGhpcy5tdXRlQnRuLmNvbnRhaW5lcixcbiAgICAgIHRoaXMucGF1c2VCdG4uY29udGFpbmVyLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0NSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5iYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5iYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyLmFkZChbdGhpcy5iYW5uZXJCZywgdGhpcy5iYW5uZXJUZXh0XSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDYwKTtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDI0MDAsIDE0MDAsIDB4MDcxMDFmLCAwLjU4KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgwYzE2MjgsIDAuOTQpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdCgtMzMwLCAtMTk1LCA2NjAsIDM5MCwgMTYpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgzLCAweGY1OWUwYiwgMC45Mik7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoLTMzMCwgLTE5NSwgNjYwLCAzOTAsIDE2KTtcblxuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNTgsICdIWURST0VMRUNUUklDIFBPV0VSIEdSSUQgU0lNVUxBVElPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM4YmRmOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTEyLCAnTU9VTlRBSU4gU1VSR0UgR1JJRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0MnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICAgIHN0cm9rZTogJyMwZjE3MmEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBzdWJ0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgLTYwLFxuICAgICAgICAnS2VlcCB0aGUgYWxwaW5lIHZhbGxleSBlbGVjdHJpZmllZCB0aHJvdWdoIFBlYWsgRXZlbmluZyBEZW1hbmQgKDE4OjAwXHUyMDEzMjI6MDApLicsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgaXNUb3VjaCA9IGlzQ29hcnNlUG9pbnRlcigpO1xuICAgIGNvbnN0IHZlcmIgPSBpc1RvdWNoID8gJ1RhcCcgOiAnQ2xpY2snO1xuICAgIGNvbnN0IGJ1bGxldHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIDI0LFxuICAgICAgICBbXG4gICAgICAgICAgYFx1MjAyMiBGQVJBREFZJ1MgTEFXIChcdTAzQjUgPSAtTiBcdTAzOTRcdTAzQTYvXHUwMzk0dCk6ICR7dmVyYn0gTUFHIHN3aXRjaGVzIHRvIGJvb3N0IGZpZWxkICYgY2xlYXIgamFtbWVkIGxvZ3MuYCxcbiAgICAgICAgICBgXHUyMDIyIFRSQU5TRk9STUVSUyAoVlx1MjA4Mi9WXHUyMDgxID0gTlx1MjA4Mi9OXHUyMDgxKTogU3RlcCBVUCB2b2x0YWdlIHRvIGN1dCBJXHUwMEIyUiBoZWF0IGxvc3MsIHN0ZXAgRE9XTiBmb3IgaG9tZXMuYCxcbiAgICAgICAgICBgXHUyMDIyIEJSRUFLRVJTOiAke3ZlcmJ9IHRyaXBwZWQgcmVkIGJyZWFrZXJzIHRvIHJlc3RvcmUgcG93ZXIgYmVmb3JlIEdyaWQgU3RhYmlsaXR5IGhpdHMgMCUuYCxcbiAgICAgICAgXS5qb2luKCdcXG4nKSxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNlMmU4ZjAnLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA5LFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiA1OTAgfSxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKDAsIDEzMiwgMjYwLCA1NiwgJ1NUQVJUIEVWRU5JTkcgU0hJRlQnLCB1bmRlZmluZWQsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICAgIH0pO1xuICAgIHN0YXJ0QnRuLmxhYmVsLnNldEZvbnRTaXplKDIwKTtcbiAgICB0aGlzLnN0eWxlQnV0dG9uKHN0YXJ0QnRuLCAweGQ5NzcwNiwgMHhmZGU2OGEpO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKFtzY3JpbSwgcGFuZWwsIGJhZGdlLCB0aXRsZSwgc3VidGl0bGUsIGJ1bGxldHMsIHN0YXJ0QnRuLmNvbnRhaW5lcl0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBhdXNlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2NSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3Qgc2NyaW0gPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMjQwMCwgMTQwMCwgMHgwNzEwMWYsIDAuNjUpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgcGFuZWwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBhbmVsLmZpbGxTdHlsZSgweDBjMTYyOCwgMC45Nik7XG4gICAgcGFuZWwuZmlsbFJvdW5kZWRSZWN0KC0xOTAsIC0xMTAsIDM4MCwgMjIwLCAxNCk7XG4gICAgcGFuZWwubGluZVN0eWxlKDIsIDB4MzhiZGY4LCAwLjkpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KC0xOTAsIC0xMTAsIDM4MCwgMjIwLCAxNCk7XG5cbiAgICBjb25zdCBoZWFkZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTY0LCAnU0hJRlQgUEFVU0VEJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IHJlc3VtZUJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKDAsIC0yLCAyMDAsIDQ4LCAnUkVTVU1FIFNISUZUJywgdW5kZWZpbmVkLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnNpbS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMucGF1c2VPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH0pO1xuICAgIHJlc3VtZUJ0bi5sYWJlbC5zZXRGb250U2l6ZSgxNyk7XG4gICAgdGhpcy5zdHlsZUJ1dHRvbihyZXN1bWVCdG4sIDB4MDI4NGM3LCAweDdkZDNmYyk7XG5cbiAgICBjb25zdCByZXN0YXJ0QnRuID0gdGhpcy5jcmVhdGVCdXR0b24oMCwgNjAsIDIwMCwgNDQsICdSRVNUQVJUIFNISUZUJywgdW5kZWZpbmVkLCAoKSA9PiB7XG4gICAgICB0aGlzLnBhdXNlT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuc3RhcnROZXdTaGlmdCgpO1xuICAgIH0pO1xuICAgIHJlc3RhcnRCdG4ubGFiZWwuc2V0Rm9udFNpemUoMTUpO1xuICAgIHRoaXMuc3R5bGVCdXR0b24ocmVzdGFydEJ0biwgMHgxZTI5M2IsIDB4NjQ3NDhiKTtcblxuICAgIHRoaXMucGF1c2VPdmVybGF5LmFkZChbc2NyaW0sIHBhbmVsLCBoZWFkZXIsIHJlc3VtZUJ0bi5jb250YWluZXIsIHJlc3RhcnRCdG4uY29udGFpbmVyXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRW5kT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLmVuZE92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjUpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDI0MDAsIDE0MDAsIDB4MDcxMDFmLCAwLjcyKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgwYzE2MjgsIDAuOTYpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdCgtMjcwLCAtMTc1LCA1NDAsIDM1MCwgMTYpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgzLCAweGY1OWUwYiwgMC45Mik7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoLTI3MCwgLTE3NSwgNTQwLCAzNTAsIDE2KTtcblxuICAgIHRoaXMuZW5kVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMjQsICdTSElGVCBDT01QTEVURSEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMzNGQzOTknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5lbmRHcmFkZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTc2LCAnR1JJRCBFTkdJTkVFUiBHUkFERTogQScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmVuZFN1bW1hcnlUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDgsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCByZXRyeUJ0biA9IHRoaXMuY3JlYXRlQnV0dG9uKDAsIDExOCwgMjMwLCA1MiwgJ1BMQVkgTkVXIFNISUZUJywgdW5kZWZpbmVkLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0TmV3U2hpZnQoKTtcbiAgICB9KTtcbiAgICByZXRyeUJ0bi5sYWJlbC5zZXRGb250U2l6ZSgxOCk7XG4gICAgdGhpcy5zdHlsZUJ1dHRvbihyZXRyeUJ0biwgMHhkOTc3MDYsIDB4ZmRlNjhhKTtcblxuICAgIHRoaXMuZW5kT3ZlcmxheS5hZGQoW1xuICAgICAgc2NyaW0sXG4gICAgICBwYW5lbCxcbiAgICAgIHRoaXMuZW5kVGl0bGVUZXh0LFxuICAgICAgdGhpcy5lbmRHcmFkZVRleHQsXG4gICAgICB0aGlzLmVuZFN1bW1hcnlUZXh0LFxuICAgICAgcmV0cnlCdG4uY29udGFpbmVyLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydE5ld1NoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2JyZWFrZXJfcmVzZXQnKTtcbiAgICBoYXB0aWNUYXAoMTUpO1xuXG4gICAgLy8gQ2xlYXIgZXhpc3RpbmcgbG9nIHZpc3VhbHNcbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLmxvZ1Zpc3VhbHMudmFsdWVzKCkpIHtcbiAgICAgIHZpcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgdmlzLnJpbmcuZGVzdHJveSgpO1xuICAgICAgdmlzLnRhZy5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMubG9nVmlzdWFscy5jbGVhcigpO1xuXG4gICAgdGhpcy5zaW0ucmVzZXRGb3JOZXdTaGlmdCh0cnVlKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmVuZE92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5wYXVzZU92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNoaWZ0RW5kKHZpY3Rvcnk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5zaW0udGVsZW1ldHJ5O1xuICAgIGNvbnN0IGZpbmFsU2NvcmUgPSBNYXRoLnJvdW5kKHQuc2NvcmUpO1xuICAgIGxldCBncmFkZSA9ICdDJztcbiAgICBpZiAodmljdG9yeSkge1xuICAgICAgaWYgKHQuYXZnRWZmaWNpZW5jeVBjdCA+PSA4OCAmJiB0LnN0YWJpbGl0eSA+PSA4MCkgZ3JhZGUgPSAnUyc7XG4gICAgICBlbHNlIGlmICh0LmF2Z0VmZmljaWVuY3lQY3QgPj0gNzggJiYgdC5zdGFiaWxpdHkgPj0gNTUpIGdyYWRlID0gJ0EnO1xuICAgICAgZWxzZSBpZiAodC5hdmdFZmZpY2llbmN5UGN0ID49IDY1KSBncmFkZSA9ICdCJztcbiAgICB9IGVsc2Uge1xuICAgICAgZ3JhZGUgPSAnRic7XG4gICAgfVxuXG4gICAgaWYgKGZpbmFsU2NvcmUgPiB0aGlzLnByb2dyZXNzLmJlc3RTY29yZSkgdGhpcy5wcm9ncmVzcy5iZXN0U2NvcmUgPSBmaW5hbFNjb3JlO1xuICAgIGlmICh2aWN0b3J5KSB7XG4gICAgICB0aGlzLnByb2dyZXNzLnNoaWZ0c0NvbXBsZXRlZCArPSAxO1xuICAgICAgaWYgKHQuYXZnRWZmaWNpZW5jeVBjdCA+IHRoaXMucHJvZ3Jlc3MuYmVzdEVmZmljaWVuY3kpIHtcbiAgICAgICAgdGhpcy5wcm9ncmVzcy5iZXN0RWZmaWNpZW5jeSA9IHQuYXZnRWZmaWNpZW5jeVBjdDtcbiAgICAgIH1cbiAgICB9XG4gICAgdm9pZCBzYXZlUHJvZ3Jlc3ModGhpcy5wcm9ncmVzcyk7XG5cbiAgICB0aGlzLmVuZFRpdGxlVGV4dC5zZXRUZXh0KHZpY3RvcnkgPyAnVkFMTEVZIEVMRUNUUklGSUVEIScgOiAnVE9UQUwgR1JJRCBCTEFDS09VVCcpO1xuICAgIHRoaXMuZW5kVGl0bGVUZXh0LnNldENvbG9yKHZpY3RvcnkgPyAnIzM0ZDM5OScgOiAnI2Y4NzE3MScpO1xuICAgIHRoaXMuZW5kR3JhZGVUZXh0LnNldFRleHQoXG4gICAgICB2aWN0b3J5ID8gYEVOR0lORUVSSU5HIEdSQURFOiAke2dyYWRlfWAgOiBgQkxBQ0tPVVQgQVQgJHt0LmNsb2NrVGV4dH0gIFx1MjAyMiAgVFJZIEFHQUlOYFxuICAgICk7XG4gICAgdGhpcy5lbmRTdW1tYXJ5VGV4dC5zZXRUZXh0KFxuICAgICAgW1xuICAgICAgICBgU0NPUkU6ICR7ZmluYWxTY29yZX0gIChCRVNUOiAke3RoaXMucHJvZ3Jlc3MuYmVzdFNjb3JlfSlgLFxuICAgICAgICBgQVZHIFRSQU5TTUlTU0lPTiBFRkZJQ0lFTkNZOiAke3QuYXZnRWZmaWNpZW5jeVBjdH0lYCxcbiAgICAgICAgYFBFQUsgREVMSVZFUkVEIFBPV0VSOiAke3QucGVha0RlbGl2ZXJlZE13fSBNV2AsXG4gICAgICAgIGBMT0dTIENMRUFSRUQ6ICR7dC5sb2dzQ2xlYXJlZH0gIHwgIEJSRUFLRVJTIFJFU0VUOiAke3QuYnJlYWtlcnNSZXNldH1gLFxuICAgICAgXS5qb2luKCdcXG4nKVxuICAgICk7XG4gICAgdGhpcy5lbmRPdmVybGF5LnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkO1xuICAgIGlmICgha2IpIHJldHVybjtcblxuICAgIGtiLm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB0aGlzLnN0YXJ0TmV3U2hpZnQoKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnN0YXJ0TmV3U2hpZnQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgY29uc3QgcmVzID0gdGhpcy5zaW0ucXVpY2tBY3Rpb24oKTtcbiAgICAgIGlmIChyZXMua2luZCA9PT0gJ2JyZWFrZXInKSB0aGlzLmF1ZGlvLnBsYXkoJ2JyZWFrZXJfcmVzZXQnKTtcbiAgICAgIGVsc2UgaWYgKHJlcy5raW5kID09PSAnbG9nJykgdGhpcy5hdWRpby5wbGF5KCdsb2dfY2xlYXInKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1PTkUnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuc2ltLmN5Y2xlTWFnbmV0KDApO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdtYWduZXQnKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1UV08nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuc2ltLmN5Y2xlTWFnbmV0KDEpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdtYWduZXQnKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1RJywgKCkgPT4gdGhpcy5vbkFkanVzdFN0ZXBVcCgtMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVcnLCAoKSA9PiB0aGlzLm9uQWRqdXN0U3RlcFVwKDEpKTtcbiAgICBrYi5vbigna2V5ZG93bi1BJywgKCkgPT4gdGhpcy5vbkFkanVzdFN0ZXBEb3duKC0xKSk7XG4gICAga2Iub24oJ2tleWRvd24tUycsICgpID0+IHRoaXMub25BZGp1c3RTdGVwRG93bigxKSk7XG4gICAga2Iub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG4ubGFiZWwuc2V0VGV4dChtdXRlZCA/ICdPRkYnIDogJ1NGWCcpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVAnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuc2ltLnBhdXNlZCA9ICF0aGlzLnNpbS5wYXVzZWQ7XG4gICAgICB0aGlzLnBhdXNlT3ZlcmxheS5zZXRWaXNpYmxlKHRoaXMuc2ltLnBhdXNlZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dEFsbCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNhZmVXID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgY29uc3Qgc2FmZUggPSBNYXRoLm1heCgzMDAsIGhlaWdodCk7XG4gICAgY29uc3QgY29tcGFjdCA9IHNhZmVXIDwgOTAwIHx8IHNhZmVIIDwgNDYwO1xuICAgIGNvbnN0IGJhckhlaWdodCA9IGNvbXBhY3QgPyA1OCA6IDc0O1xuXG4gICAgLy8gMS4gQ292ZXItc2NhbGUgc2NlbmljIGJhY2tkcm9wIHRvIGZpbGwgdmlld3BvcnQgd2l0aCBubyBsZXR0ZXJib3hpbmdcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoc2FmZVcgLyAyMDQ4LCBzYWZlSCAvIDEwMjQpO1xuICAgIHRoaXMuYmFja2Ryb3Auc2V0UG9zaXRpb24oc2FmZVcgLyAyLCBzYWZlSCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMuZHVza092ZXJsYXkuc2V0U2l6ZShzYWZlVywgc2FmZUgpO1xuXG4gICAgLy8gMi4gRml0IDE0MDB4NzYwIHdvcmxkIGNsZWFubHkgYmVsb3cgdGhlIFRvcCBIVURcbiAgICBjb25zdCBhdmFpbEggPSBzYWZlSCAtIGJhckhlaWdodDtcbiAgICBjb25zdCB3b3JsZFNjYWxlID0gTWF0aC5taW4oc2FmZVcgLyBXT1JMRF9XLCBhdmFpbEggLyAoV09STERfSCAtIDkwKSk7XG4gICAgY29uc3QgY2xhbXBlZFNjYWxlID0gTWF0aC5tYXgoMC4zNSwgTWF0aC5taW4oMS4yNSwgd29ybGRTY2FsZSkpO1xuICAgIGNvbnN0IG9mZnNldFggPSAoc2FmZVcgLSBXT1JMRF9XICogY2xhbXBlZFNjYWxlKSAvIDI7XG4gICAgY29uc3Qgb2Zmc2V0WSA9IGJhckhlaWdodCArIChhdmFpbEggLSAoV09STERfSCAtIDkwKSAqIGNsYW1wZWRTY2FsZSkgLyAyIC0gOTAgKiBjbGFtcGVkU2NhbGU7XG4gICAgdGhpcy53b3JsZFJvb3Quc2V0UG9zaXRpb24ob2Zmc2V0WCwgb2Zmc2V0WSkuc2V0U2NhbGUoY2xhbXBlZFNjYWxlKTtcblxuICAgIC8vIDMuIExheW91dCBUb3AgSFVEIGJhclxuICAgIGNvbnN0IGxlZnRQYWQgPSBjb21wYWN0ID8gNTQgOiAxNjsgLy8gbGVhdmUgcm9vbSBmb3IgaG9zdCBQbGF5IG1lbnUgb24gcGhvbmVzXG4gICAgY29uc3QgcmlnaHRQYWQgPSAxNDtcbiAgICBjb25zdCBzdGFiVyA9IGNvbXBhY3QgPyBNYXRoLm1pbigxODAsIHNhZmVXICogMC4yNCkgOiBNYXRoLm1pbigyNjAsIHNhZmVXICogMC4yNCk7XG4gICAgY29uc3Qgc3BhcmtXID0gY29tcGFjdCA/IE1hdGgubWluKDE1MCwgc2FmZVcgKiAwLjIpIDogTWF0aC5taW4oMjMwLCBzYWZlVyAqIDAuMjIpO1xuICAgIGNvbnN0IHNwYXJrSCA9IGNvbXBhY3QgPyAyNCA6IDMwO1xuICAgIGNvbnN0IHNwYXJrWCA9IHNhZmVXIC8gMiAtIHNwYXJrVyAvIDI7XG4gICAgY29uc3Qgc3BhcmtZID0gY29tcGFjdCA/IDI5IDogMzk7XG5cbiAgICB0aGlzLmh1ZExheW91dCA9IHtcbiAgICAgIHdpZHRoOiBzYWZlVyxcbiAgICAgIGhlaWdodDogc2FmZUgsXG4gICAgICBjb21wYWN0LFxuICAgICAgYmFySGVpZ2h0LFxuICAgICAgc3RhYlg6IGxlZnRQYWQsXG4gICAgICBzdGFiWTogY29tcGFjdCA/IDM4IDogNDgsXG4gICAgICBzdGFiVyxcbiAgICAgIHNwYXJrWCxcbiAgICAgIHNwYXJrWSxcbiAgICAgIHNwYXJrVyxcbiAgICAgIHNwYXJrSCxcbiAgICB9O1xuXG4gICAgLy8gRHJhdyB0b3AgSFVEIGRhcmsgdHJhbnNsdWNlbnQgYmFyXG4gICAgdGhpcy5odWRCZ0dmeC5jbGVhcigpO1xuICAgIHRoaXMuaHVkQmdHZnguZmlsbFN0eWxlKDB4MDkxMTFmLCAwLjkyKTtcbiAgICB0aGlzLmh1ZEJnR2Z4LmZpbGxSZWN0KDAsIDAsIHNhZmVXLCBiYXJIZWlnaHQpO1xuICAgIHRoaXMuaHVkQmdHZngubGluZVN0eWxlKDIsIDB4MzM0MTU1LCAwLjkpO1xuICAgIHRoaXMuaHVkQmdHZngubGluZUJldHdlZW4oMCwgYmFySGVpZ2h0LCBzYWZlVywgYmFySGVpZ2h0KTtcblxuICAgIGNvbnN0IGZvbnRTbWFsbCA9IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCc7XG4gICAgY29uc3QgZm9udE1lZCA9IGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCc7XG5cbiAgICB0aGlzLmh1ZERlbGl2ZXJlZFRleHQuc2V0Rm9udFNpemUoZm9udE1lZCkuc2V0UG9zaXRpb24obGVmdFBhZCwgY29tcGFjdCA/IDYgOiAxMCk7XG4gICAgdGhpcy5odWREZW1hbmRUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoZm9udE1lZClcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0UGFkICsgKGNvbXBhY3QgPyAxMTIgOiAxNDgpLCBjb21wYWN0ID8gNiA6IDEwKTtcbiAgICB0aGlzLmh1ZFN0YWJpbGl0eUxhYmVsLnNldEZvbnRTaXplKGZvbnRTbWFsbCkuc2V0UG9zaXRpb24obGVmdFBhZCwgY29tcGFjdCA/IDIzIDogMzApO1xuXG4gICAgdGhpcy5odWRDbG9ja1RleHQuc2V0Rm9udFNpemUoZm9udE1lZCkuc2V0UG9zaXRpb24oc2FmZVcgLyAyLCBjb21wYWN0ID8gNSA6IDgpO1xuICAgIHRoaXMuaHVkU2hpZnRTdWJUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICc5cHgnIDogJzExcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHNhZmVXIC8gMiwgY29tcGFjdCA/IDE5IDogMjMpXG4gICAgICAuc2V0VmlzaWJsZSghY29tcGFjdCk7XG5cbiAgICBjb25zdCBidG5ZID0gYmFySGVpZ2h0IC8gMjtcbiAgICBjb25zdCBwYXVzZVggPSBzYWZlVyAtIHJpZ2h0UGFkIC0gMjI7XG4gICAgY29uc3QgbXV0ZVggPSBwYXVzZVggLSA1MjtcbiAgICB0aGlzLnBhdXNlQnRuLmNvbnRhaW5lci5zZXRQb3NpdGlvbihwYXVzZVgsIGJ0blkpO1xuICAgIHRoaXMubXV0ZUJ0bi5jb250YWluZXIuc2V0UG9zaXRpb24obXV0ZVgsIGJ0blkpO1xuXG4gICAgY29uc3Qgc2NvcmVSaWdodCA9IG11dGVYIC0gMzI7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0Rm9udFNpemUoZm9udE1lZCkuc2V0UG9zaXRpb24oc2NvcmVSaWdodCwgY29tcGFjdCA/IDEwIDogMTQpO1xuICAgIHRoaXMuaHVkRWZmVGV4dC5zZXRGb250U2l6ZShmb250U21hbGwpLnNldFBvc2l0aW9uKHNjb3JlUmlnaHQsIGNvbXBhY3QgPyAzMCA6IDM4KTtcblxuICAgIC8vIEJhbm5lciBqdXN0IGJlbG93IEhVRFxuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHNhZmVXIC8gMiwgYmFySGVpZ2h0ICsgMjQpO1xuXG4gICAgLy8gQ2VudGVyIG92ZXJsYXlzICYgc2NhbGUgdG8gZml0IGNsZWFubHkgb24gc21hbGwgc2NyZWVuc1xuICAgIGNvbnN0IG92ZXJsYXlTY2FsZSA9IE1hdGgubWluKDEsIChzYWZlVyAtIDMyKSAvIDY4MCwgKHNhZmVIIC0gMjgpIC8gNDEwKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRQb3NpdGlvbihzYWZlVyAvIDIsIHNhZmVIIC8gMikuc2V0U2NhbGUob3ZlcmxheVNjYWxlKTtcbiAgICB0aGlzLmVuZE92ZXJsYXkuc2V0UG9zaXRpb24oc2FmZVcgLyAyLCBzYWZlSCAvIDIpLnNldFNjYWxlKE1hdGgubWluKDEsIChzYWZlVyAtIDMyKSAvIDU2MCwgKHNhZmVIIC0gMjgpIC8gMzcwKSk7XG4gICAgdGhpcy5wYXVzZU92ZXJsYXkuc2V0UG9zaXRpb24oc2FmZVcgLyAyLCBzYWZlSCAvIDIpLnNldFNjYWxlKE1hdGgubWluKDEsIChzYWZlVyAtIDMyKSAvIDQwMCwgKHNhZmVIIC0gMjgpIC8gMjQwKSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuICAgIHRoaXMuc2ltLnN0ZXAoZHQpO1xuXG4gICAgLy8gVXBkYXRlIHR1cmJpbmUgaHVtIGF1ZGlvXG4gICAgY29uc3QgYXZnUnBtTm9ybSA9XG4gICAgICAodGhpcy5zaW0udHVyYmluZXNbMF0ucnBtICsgdGhpcy5zaW0udHVyYmluZXNbMV0ucnBtKSAvIDYwMDtcbiAgICB0aGlzLmF1ZGlvLnVwZGF0ZVR1cmJpbmVIdW0oYXZnUnBtTm9ybSwgdGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuc2ltLnBhdXNlZCk7XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuXG4gICAgLy8gUmVuZGVyIGFsbCBkeW5hbWljIHZpc3VhbHMgJiB0ZWxlbWV0cnlcbiAgICB0aGlzLnJlbmRlckR5bmFtaWNGcmFtZShkdCk7XG5cbiAgICAvLyBTeW5jIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgY29uc3QgdCA9IHRoaXMuc2ltLnRlbGVtZXRyeTtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9IHRoaXMuc2ltLnNjcmVlbjtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjb3JlID0gTWF0aC5yb3VuZCh0LnNjb3JlKTtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLmxpdmVzID0gTWF0aC5jZWlsKHQuc3RhYmlsaXR5IC8gMjUpO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0ge1xuICAgICAgICBzdGFiaWxpdHk6IE1hdGgucm91bmQodC5zdGFiaWxpdHkpLFxuICAgICAgICBkZWxpdmVyZWRNdzogTnVtYmVyKHQuZGVsaXZlcmVkTXcudG9GaXhlZCgxKSksXG4gICAgICAgIGRlbWFuZE13OiBOdW1iZXIodC5kZW1hbmRNdy50b0ZpeGVkKDEpKSxcbiAgICAgICAgc3RlcFVwUmF0aW86IHQuc3RlcFVwUmF0aW8sXG4gICAgICAgIHN0ZXBEb3duRGVub206IHQuc3RlcERvd25EZW5vbSxcbiAgICAgICAgbGluZUxvc3NNdzogTnVtYmVyKHQubGluZUxvc3NNdy50b0ZpeGVkKDEpKSxcbiAgICAgICAgc2hpZnRSZW1haW5pbmc6IE51bWJlcih0LnNoaWZ0UmVtYWluaW5nLnRvRml4ZWQoMSkpLFxuICAgICAgfTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckR5bmFtaWNGcmFtZShfZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLnNpbS50ZWxlbWV0cnk7XG5cbiAgICAvLyBEdXNrIHByb2dyZXNzaW9uIGRhcmtlbmluZyBzbW9vdGhseSBhY3Jvc3MgMTg6MDAgLT4gMjI6MDBcbiAgICBjb25zdCBzaGlmdEZyYWMgPSB0LnNoaWZ0RWxhcHNlZCAvIHQuc2hpZnREdXJhdGlvbjtcbiAgICB0aGlzLmR1c2tPdmVybGF5LnNldEZpbGxTdHlsZSgweDA2MGQxYywgMC4xMiArIHNoaWZ0RnJhYyAqIDAuMjgpO1xuXG4gICAgdGhpcy5yZW5kZXJXYXRlckFuZFBlbnN0b2NrcygpO1xuICAgIHRoaXMucmVuZGVyVHVyYmluZXNBbmRGbHV4KCk7XG4gICAgdGhpcy5zeW5jTG9nVmlzdWFscygpO1xuICAgIHRoaXMucmVuZGVyUG93ZXJMaW5lcygpO1xuICAgIHRoaXMucmVuZGVyVG93bldpbmRvd3MoKTtcbiAgICB0aGlzLnJlbmRlckJyZWFrZXJzQW5kVHJhbnNmb3JtZXJzKCk7XG4gICAgdGhpcy5yZW5kZXJQYXJ0aWNsZXMoKTtcbiAgICB0aGlzLnJlbmRlclRvcEh1ZCgpO1xuICAgIHRoaXMucmVuZGVyQmFubmVyKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcldhdGVyQW5kUGVuc3RvY2tzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLndhdGVyR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIE1vdW50YWluIFJlc2Vydm9pciBib2R5ICh4OiAwLi4yNDIsIHk6IDI0OC4uNzAwKVxuICAgIGcuZmlsbFN0eWxlKDB4MGVhNWU5LCAwLjU2KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKDAsIDcwMCk7XG4gICAgZy5saW5lVG8oMCwgMjUwKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8PSAyNDI7IHggKz0gMTYpIHtcbiAgICAgIGNvbnN0IHdhdmVZID0gMjUwICsgTWF0aC5zaW4oeCAqIDAuMDQ1ICsgdGhpcy5hbmltVGltZSAqIDIuNCkgKiA0LjU7XG4gICAgICBnLmxpbmVUbyh4LCB3YXZlWSk7XG4gICAgfVxuICAgIGcubGluZVRvKDI0MiwgNzAwKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIERlZXBlciB3YXRlciBncmFkaWVudCBsYXllclxuICAgIGcuZmlsbFN0eWxlKDB4MDM2OWExLCAwLjUpO1xuICAgIGcuZmlsbFJlY3QoMCwgMzIwLCAyNDIsIDM4MCk7XG5cbiAgICAvLyBTdXJmYWNlIHNoaW1tZXIgZm9hbVxuICAgIGcubGluZVN0eWxlKDMsIDB4ZTBmMmZlLCAwLjcyKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IHggPSAwOyB4IDw9IDI0MDsgeCArPSAxMikge1xuICAgICAgY29uc3Qgd2F2ZVkgPSAyNTAgKyBNYXRoLnNpbih4ICogMC4wNDUgKyB0aGlzLmFuaW1UaW1lICogMi40KSAqIDQuNTtcbiAgICAgIGlmICh4ID09PSAwKSBnLm1vdmVUbyh4LCB3YXZlWSk7XG4gICAgICBlbHNlIGcubGluZVRvKHgsIHdhdmVZKTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBBbmltYXRlZCBpbnRha2UgZmxvdyBzdHJlYWtzIGluc2lkZSBwZW5zdG9ja3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgdHVyYiA9IHRoaXMuc2ltLnR1cmJpbmVzW2ldO1xuICAgICAgY29uc3QgcG9zID0gVFVSQklORV9QT1NbaV07XG4gICAgICBjb25zdCBmbG93U3BlZWQgPSB0dXJiLmphbW1lZEJ5TG9nSWQgIT09IG51bGwgPyAwLjEyIDogMS4wO1xuXG4gICAgICAvLyBXYXRlciBzdHJlYW0gaW5zaWRlIGNvbmR1aXRcbiAgICAgIGcuZmlsbFN0eWxlKDB4MzhiZGY4LCB0dXJiLmphbW1lZEJ5TG9nSWQgIT09IG51bGwgPyAwLjI4IDogMC42Mik7XG4gICAgICBnLmZpbGxSZWN0KDIzNiwgcG9zLnkgLSAxOCwgNzIsIDM2KTtcblxuICAgICAgLy8gQW5pbWF0ZWQgd2hpdGUgZm9hbSBkYXNoZXMgcnVzaGluZyBpbnRvIHR1cmJpbmVcbiAgICAgIGcubGluZVN0eWxlKDMsIDB4ZTBmMmZlLCB0dXJiLmphbW1lZEJ5TG9nSWQgIT09IG51bGwgPyAwLjI1IDogMC44KTtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgMzsgaysrKSB7XG4gICAgICAgIGNvbnN0IHBoYXNlID0gKCh0aGlzLmFuaW1UaW1lICogMi4yICogZmxvd1NwZWVkICsgayAqIDAuMzMpICUgMSkgKiA2ODtcbiAgICAgICAgY29uc3Qgc3ggPSAyMzYgKyBwaGFzZTtcbiAgICAgICAgY29uc3Qgc3kgPSBwb3MueSAtIDggKyBrICogODtcbiAgICAgICAgZy5saW5lQmV0d2VlbihzeCwgc3ksIE1hdGgubWluKDMwNiwgc3ggKyAxNCksIHN5KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBUYWlscmFjZSByaXZlciBkaXNjaGFyZ2UgYXQgYm90dG9tIHJpZ2h0IG9mIGRhbVxuICAgIGcuZmlsbFN0eWxlKDB4MDI4NGM3LCAwLjU1KTtcbiAgICBnLmZpbGxSZWN0KDUzNSwgNjUwLCA4NjUsIDU1KTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweGJhZTZmZCwgMC41KTtcbiAgICBmb3IgKGxldCBrID0gMDsgayA8IDY7IGsrKykge1xuICAgICAgY29uc3QgcnggPSA1NDUgKyAoKHRoaXMuYW5pbVRpbWUgKiA5MCArIGsgKiAxNDApICUgODQwKTtcbiAgICAgIGcubGluZUJldHdlZW4ocngsIDY2OCArIChrICUgMikgKiAxMCwgcnggKyAzNiwgNjY4ICsgKGsgJSAyKSAqIDEwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclR1cmJpbmVzQW5kRmx1eCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5mbHV4R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCB0dXJiID0gdGhpcy5zaW0udHVyYmluZXNbaV07XG4gICAgICBjb25zdCBwb3MgPSBUVVJCSU5FX1BPU1tpXTtcblxuICAgICAgLy8gUm90YXRlIHJvdG9yIHNwcml0ZVxuICAgICAgdGhpcy5yb3RvclNwcml0ZXNbaV0uc2V0Um90YXRpb24odHVyYi5hbmdsZSk7XG5cbiAgICAgIC8vIEdsb3dpbmcgbWFnbmV0aWMgZmllbGQgcmluZ3Mgd2hlbiBlbGVjdHJvbWFnbmV0IGlzIE9OXG4gICAgICBpZiAodHVyYi5tYWduZXRMZXZlbCA+IDApIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjcyICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDYgKyBpKSAqIDAuMjg7XG4gICAgICAgIGNvbnN0IGZpZWxkQ29sb3IgPSB0dXJiLm1hZ25ldExldmVsID09PSAyID8gMHhmNTllMGIgOiAweDM4YmRmODtcbiAgICAgICAgY29uc3QgcmFkaXVzID0gNTYgKyAodHVyYi5tYWduZXRMZXZlbCA9PT0gMiA/IDYgOiAyKTtcbiAgICAgICAgZy5saW5lU3R5bGUodHVyYi5tYWduZXRMZXZlbCA9PT0gMiA/IDQgOiAyLjUsIGZpZWxkQ29sb3IsIDAuNTUgKiBwdWxzZSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgcmFkaXVzKTtcblxuICAgICAgICAvLyBJbmR1Y2VkIGN1cnJlbnQgYXVyYSB3aGVuIGFjdHVhbGx5IHNwaW5uaW5nIChcdTAzOTRcdTAzQTYvXHUwMzk0dCA+IDAhKVxuICAgICAgICBpZiAodHVyYi5mbHV4UmF0ZVdiUyA+IDAuNSkge1xuICAgICAgICAgIGcubGluZVN0eWxlKDMsIDB4ZmRlMDQ3LCBNYXRoLm1pbigwLjg1LCB0dXJiLmZsdXhSYXRlV2JTIC8gMjApKTtcbiAgICAgICAgICBnLnN0cm9rZUNpcmNsZShwb3MueCwgcG9zLnksIDQ0KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgbWFnbmV0IHRvZ2dsZSBidXR0b24gYXBwZWFyYW5jZVxuICAgICAgY29uc3QgYnRuID0gdGhpcy5tYWduZXRCdXR0b25zW2ldO1xuICAgICAgaWYgKHR1cmIubWFnbmV0TGV2ZWwgPT09IDApIHtcbiAgICAgICAgdGhpcy5zdHlsZUJ1dHRvbihidG4sIDB4MWUyOTNiLCAweDY0NzQ4Yik7XG4gICAgICAgIGJ0bi5zdWJsYWJlbD8uc2V0VGV4dCgnT0ZGICgwVCknKS5zZXRDb2xvcignIzk0YTNiOCcpO1xuICAgICAgfSBlbHNlIGlmICh0dXJiLm1hZ25ldExldmVsID09PSAxKSB7XG4gICAgICAgIHRoaXMuc3R5bGVCdXR0b24oYnRuLCAweDBjNGE2ZSwgMHgzOGJkZjgpO1xuICAgICAgICBidG4uc3VibGFiZWw/LnNldFRleHQoJzEuMCBUJykuc2V0Q29sb3IoJyM3ZGQzZmMnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3R5bGVCdXR0b24oYnRuLCAweDc4MzUwZiwgMHhmYmJmMjQpO1xuICAgICAgICBidG4uc3VibGFiZWw/LnNldFRleHQoJ0JPT1NUIDEuNlQnKS5zZXRDb2xvcignI2ZkZTA0NycpO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgRmFyYWRheSByZWFkb3V0IGJlbG93IHR1cmJpbmVcbiAgICAgIGNvbnN0IGphbW1lZFRhZyA9IHR1cmIuamFtbWVkQnlMb2dJZCAhPT0gbnVsbCA/ICcgW0pBTSFdJyA6ICcnO1xuICAgICAgdGhpcy50dXJiaW5lUmVhZG91dHNbaV0uc2V0VGV4dChcbiAgICAgICAgYCR7TWF0aC5yb3VuZCh0dXJiLnJwbSl9IFJQTSB8IFx1MDM5NFx1MDNBNi9cdTAzOTR0ICR7dHVyYi5mbHV4UmF0ZVdiUy50b0ZpeGVkKDEpfSB8ICR7dHVyYi5pbmR1Y2VkS3YudG9GaXhlZCgxKX1rViR7amFtbWVkVGFnfWBcbiAgICAgICk7XG4gICAgICB0aGlzLnR1cmJpbmVSZWFkb3V0c1tpXS5zZXRDb2xvcihcbiAgICAgICAgdHVyYi5qYW1tZWRCeUxvZ0lkICE9PSBudWxsXG4gICAgICAgICAgPyAnI2Y4NzE3MSdcbiAgICAgICAgICA6IHR1cmIuZmx1eFJhdGVXYlMgPCAwLjVcbiAgICAgICAgICA/ICcjOTRhM2I4J1xuICAgICAgICAgIDogJyNlMmU4ZjAnXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIEZhcmFkYXkgcGxhdGUgc3VtbWFyeVxuICAgIGNvbnN0IHQgPSB0aGlzLnNpbS50ZWxlbWV0cnk7XG4gICAgdGhpcy5mYXJhZGF5UGxhdGVUZXh0LnNldFRleHQoXG4gICAgICBgVl9nZW46ICR7dC5nZW5Wb2x0YWdlS3YudG9GaXhlZCgxKX0ga1YgIHwgIFBfZ2VuOiAke01hdGgucm91bmQodC5nZW5lcmF0ZWRNdyl9IE1XYFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNMb2dWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGFjdGl2ZUlkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuXG4gICAgZm9yIChjb25zdCBsb2cgb2YgdGhpcy5zaW0ubG9ncykge1xuICAgICAgYWN0aXZlSWRzLmFkZChsb2cuaWQpO1xuICAgICAgbGV0IHZpcyA9IHRoaXMubG9nVmlzdWFscy5nZXQobG9nLmlkKTtcbiAgICAgIGNvbnN0IGxhbmVZID0gVFVSQklORV9QT1NbbG9nLmxhbmVdLnk7XG4gICAgICBjb25zdCB3b3JsZFggPSAzNiArIGxvZy54ICogMTg4O1xuICAgICAgY29uc3Qgd29ybGRZID0gbGFuZVkgKyBsb2cueU9mZnNldCArIE1hdGguc2luKGxvZy5ib2JQaGFzZSkgKiA0O1xuXG4gICAgICBpZiAoIXZpcykge1xuICAgICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAgIC5pbWFnZSh3b3JsZFgsIHdvcmxkWSwgJ2Zsb2F0aW5nX2xvZycpXG4gICAgICAgICAgLnNldFNjYWxlKDAuMzgpXG4gICAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgc3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICAgICAgaWYgKHRoaXMuc2ltLmNsZWFyTG9nKGxvZy5pZCkpIHtcbiAgICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnbG9nX2NsZWFyJyk7XG4gICAgICAgICAgICBoYXB0aWNUYXAoMTQpO1xuICAgICAgICAgICAgdGhpcy5zcGF3bkJ1cnN0KHNwcml0ZS54LCBzcHJpdGUueSwgMHg3ZGQzZmMsIDE0KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgICBjb25zdCB0YWcgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KHdvcmxkWCwgd29ybGRZIC0gMjQsICdDTEVBUicsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzdmMWQxZGNjJyxcbiAgICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMiB9LFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgICAgdGhpcy53b3JsZFJvb3QuYWRkKFtyaW5nLCBzcHJpdGUsIHRhZ10pO1xuICAgICAgICB2aXMgPSB7IHNwcml0ZSwgcmluZywgdGFnIH07XG4gICAgICAgIHRoaXMubG9nVmlzdWFscy5zZXQobG9nLmlkLCB2aXMpO1xuICAgICAgfVxuXG4gICAgICB2aXMuc3ByaXRlLnNldFBvc2l0aW9uKHdvcmxkWCwgd29ybGRZKTtcbiAgICAgIHZpcy5zcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4obG9nLmJvYlBoYXNlICogMC43KSAqIDAuMDYpO1xuICAgICAgdmlzLnRhZy5zZXRQb3NpdGlvbih3b3JsZFgsIHdvcmxkWSAtIDI2KTtcbiAgICAgIHZpcy50YWcuc2V0VGV4dChsb2cuamFtbWVkID8gJ0pBTU1FRCEgVEFQJyA6ICdMT0cnKTtcbiAgICAgIHZpcy50YWcuc2V0QmFja2dyb3VuZENvbG9yKGxvZy5qYW1tZWQgPyAnI2I5MWMxY2VlJyA6ICcjMGYxNzJhY2MnKTtcblxuICAgICAgdmlzLnJpbmcuY2xlYXIoKTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA4KSAqIDAuNDU7XG4gICAgICB2aXMucmluZy5saW5lU3R5bGUobG9nLmphbW1lZCA/IDMgOiAyLCBsb2cuamFtbWVkID8gMHhlZjQ0NDQgOiAweGZiYmYyNCwgcHVsc2UpO1xuICAgICAgdmlzLnJpbmcuc3Ryb2tlUm91bmRlZFJlY3Qod29ybGRYIC0gNDgsIHdvcmxkWSAtIDIwLCA5NiwgNDAsIDEyKTtcbiAgICB9XG5cbiAgICAvLyBEZXN0cm95IGNsZWFyZWQgbG9nc1xuICAgIGZvciAoY29uc3QgW2lkLCB2aXNdIG9mIHRoaXMubG9nVmlzdWFscy5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghYWN0aXZlSWRzLmhhcyhpZCkpIHtcbiAgICAgICAgdmlzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHZpcy5yaW5nLmRlc3Ryb3koKTtcbiAgICAgICAgdmlzLnRhZy5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMubG9nVmlzdWFscy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUG93ZXJMaW5lcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5wb3dlckxpbmVHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHQgPSB0aGlzLnNpbS50ZWxlbWV0cnk7XG4gICAgY29uc3QgYW55VHJpcHBlZCA9XG4gICAgICB0aGlzLnNpbS5icmVha2Vycy5nZW4udHJpcHBlZCB8fFxuICAgICAgdGhpcy5zaW0uYnJlYWtlcnMubGluZS50cmlwcGVkIHx8XG4gICAgICB0aGlzLnNpbS5icmVha2Vycy50b3duLnRyaXBwZWQ7XG4gICAgY29uc3QgZW5lcmdpemVkID0gIWFueVRyaXBwZWQgJiYgdC5kZWxpdmVyZWRNdyA+IDAuNTtcblxuICAgIC8vIENvbG9yIGludGVycG9sYXRpb24gYmFzZWQgb24gSVx1MDBCMlIgaGVhdFJhdGlvICgwID0gY29vbCBjeWFuL2dvbGQsIDEgPSBnbG93aW5nIHJlZC1vcmFuZ2UhKVxuICAgIGNvbnN0IGhlYXQgPSB0LmhlYXRSYXRpbztcbiAgICBjb25zdCB3aXJlQ29sb3IgPSAhZW5lcmdpemVkXG4gICAgICA/IDB4NDc1NTY5XG4gICAgICA6IGhlYXQgPiAwLjU1XG4gICAgICA/IDB4Zjk3MzE2XG4gICAgICA6IGhlYXQgPiAwLjI1XG4gICAgICA/IDB4ZmJiZjI0XG4gICAgICA6IDB4MzhiZGY4O1xuICAgIGNvbnN0IGdsb3dDb2xvciA9ICFlbmVyZ2l6ZWQgPyAweDMzNDE1NSA6IGhlYXQgPiAwLjQ1ID8gMHhlZjQ0NDQgOiAweDdkZDNmYztcblxuICAgIC8vIDEuIERhbSBHZW5lcmF0b3IgQnVzYmFyIHRvIFN0ZXAtVXAgVHJhbnNmb3JtZXJcbiAgICBnLmxpbmVTdHlsZSg0LCB0aGlzLnNpbS5icmVha2Vycy5nZW4udHJpcHBlZCA/IDB4NDc1NTY5IDogMHhmYmJmMjQsIDAuOSk7XG4gICAgZy5saW5lQmV0d2Vlbig0MTQsIDM0MiwgNTE0LCA0MjQpO1xuICAgIGcubGluZUJldHdlZW4oNDE0LCA1MDYsIDUxNCwgNDI0KTtcbiAgICBnLmxpbmVCZXR3ZWVuKDUxNCwgNDI0LCBTVEVQX1VQX1BPUy54IC0gNDIsIFNURVBfVVBfUE9TLnkgLSAzNik7XG5cbiAgICAvLyAyLiBIaWdoLVZvbHRhZ2UgQ2F0ZW5hcnkgU3BhbnMgKGNvbnRpbnVvdXMgYWNyb3NzIHRvd2VyIGNyb3NzLWFybSBpbnN1bGF0b3JzKVxuICAgIGNvbnN0IHQxVG9wWSA9IFRPV0VSMV9QT1MueSAtIDI2O1xuICAgIGNvbnN0IHQxQm90WSA9IFRPV0VSMV9QT1MueSArIDEyO1xuICAgIGNvbnN0IHQyVG9wWSA9IFRPV0VSMl9QT1MueSAtIDI2O1xuICAgIGNvbnN0IHQyQm90WSA9IFRPV0VSMl9QT1MueSArIDEyO1xuXG4gICAgY29uc3Qgc3BhbnM6IEFycmF5PFtudW1iZXIsIG51bWJlciwgbnVtYmVyLCBudW1iZXIsIG51bWJlcl0+ID0gW1xuICAgICAgLy8gVXBwZXIgcGhhc2UgbGluZVxuICAgICAgW1NURVBfVVBfUE9TLnggKyAxMiwgU1RFUF9VUF9QT1MueSAtIDU0LCBUT1dFUjFfUE9TLnggLSAzMiwgdDFUb3BZLCAxOF0sXG4gICAgICBbVE9XRVIxX1BPUy54IC0gMzIsIHQxVG9wWSwgVE9XRVIxX1BPUy54ICsgMzIsIHQxVG9wWSwgMl0sXG4gICAgICBbVE9XRVIxX1BPUy54ICsgMzIsIHQxVG9wWSwgVE9XRVIyX1BPUy54IC0gMzIsIHQyVG9wWSwgMjJdLFxuICAgICAgW1RPV0VSMl9QT1MueCAtIDMyLCB0MlRvcFksIFRPV0VSMl9QT1MueCArIDMyLCB0MlRvcFksIDJdLFxuICAgICAgW1RPV0VSMl9QT1MueCArIDMyLCB0MlRvcFksIFNURVBfRE9XTl9QT1MueCAtIDE2LCBTVEVQX0RPV05fUE9TLnkgLSA1NCwgMThdLFxuICAgICAgLy8gTG93ZXIgcGhhc2UgbGluZVxuICAgICAgW1NURVBfVVBfUE9TLnggKyAyOCwgU1RFUF9VUF9QT1MueSAtIDQ4LCBUT1dFUjFfUE9TLnggLSA0MiwgdDFCb3RZLCAyMF0sXG4gICAgICBbVE9XRVIxX1BPUy54IC0gNDIsIHQxQm90WSwgVE9XRVIxX1BPUy54ICsgNDIsIHQxQm90WSwgMl0sXG4gICAgICBbVE9XRVIxX1BPUy54ICsgNDIsIHQxQm90WSwgVE9XRVIyX1BPUy54IC0gNDIsIHQyQm90WSwgMjZdLFxuICAgICAgW1RPV0VSMl9QT1MueCAtIDQyLCB0MkJvdFksIFRPV0VSMl9QT1MueCArIDQyLCB0MkJvdFksIDJdLFxuICAgICAgW1RPV0VSMl9QT1MueCArIDQyLCB0MkJvdFksIFNURVBfRE9XTl9QT1MueCAtIDIsIFNURVBfRE9XTl9QT1MueSAtIDQ4LCAyMF0sXG4gICAgXTtcblxuICAgIGZvciAoY29uc3QgW3gxLCB5MSwgeDIsIHkyLCBzYWddIG9mIHNwYW5zKSB7XG4gICAgICAvLyBUaGVybWFsIGhlYXQgaGFsbyB3aGVuIElcdTAwQjJSIGxvc3MgaXMgbm90aWNlYWJsZVxuICAgICAgaWYgKGVuZXJnaXplZCAmJiBoZWF0ID4gMC4xMikge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNyArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA5KSAqIDAuMztcbiAgICAgICAgZy5saW5lU3R5bGUoMTAgKyBoZWF0ICogOCwgZ2xvd0NvbG9yLCAoMC4xNiArIGhlYXQgKiAwLjM4KSAqIHB1bHNlKTtcbiAgICAgICAgdGhpcy5zdHJva2VDYXRlbmFyeShnLCB4MSwgeTEsIHgyLCB5Miwgc2FnKTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFpbiBjb25kdWN0b3IgY2FibGVcbiAgICAgIGcubGluZVN0eWxlKDMuMiwgd2lyZUNvbG9yLCAwLjk2KTtcbiAgICAgIHRoaXMuc3Ryb2tlQ2F0ZW5hcnkoZywgeDEsIHkxLCB4MiwgeTIsIHNhZyk7XG5cbiAgICAgIC8vIEZsb3dpbmcgY3VycmVudCBwdWxzZSBvcmJzIGFsb25nIGxpbmVcbiAgICAgIGlmIChlbmVyZ2l6ZWQpIHtcbiAgICAgICAgY29uc3Qgc3BlZWQgPSAwLjU1ICsgTWF0aC5taW4oMS4yLCB0LmRlbGl2ZXJlZE13IC8gMTEwKTtcbiAgICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCAyOyBrKyspIHtcbiAgICAgICAgICBjb25zdCB1ID0gKHRoaXMuYW5pbVRpbWUgKiBzcGVlZCArIGsgKiAwLjUpICUgMTtcbiAgICAgICAgICBjb25zdCBwdCA9IHRoaXMuc2FtcGxlQ2F0ZW5hcnkoeDEsIHkxLCB4MiwgeTIsIHNhZywgdSk7XG4gICAgICAgICAgZy5maWxsU3R5bGUoaGVhdCA+IDAuNTUgPyAweGZlZjA4YSA6IDB4ZTBmMmZlLCAwLjk1KTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUocHQueCwgcHQueSwgNC4yKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIFN0ZXAtRG93biBTdWJzdGF0aW9uIHRvIFRvd24gRGlzdHJpYnV0aW9uIEZlZWRlclxuICAgIGcubGluZVN0eWxlKDMuNSwgZW5lcmdpemVkID8gMHgzNGQzOTkgOiAweDQ3NTU2OSwgMC45Mik7XG4gICAgdGhpcy5zdHJva2VDYXRlbmFyeShcbiAgICAgIGcsXG4gICAgICBTVEVQX0RPV05fUE9TLnggKyAyNixcbiAgICAgIFNURVBfRE9XTl9QT1MueSAtIDQ0LFxuICAgICAgVE9XTl9QT1MueCAtIDkwLFxuICAgICAgVE9XTl9QT1MueSAtIDEyLFxuICAgICAgMTRcbiAgICApO1xuXG4gICAgLy8gVXBkYXRlIElcdTAwQjJSIExpbmUgTG9zcyBUZWxlbWV0cnkgUGxhdGVcbiAgICBjb25zdCBwbGF0ZVcgPSAzNjA7XG4gICAgY29uc3QgcGxhdGVIID0gNjI7XG4gICAgY29uc3QgcHggPSA4NzUgLSBwbGF0ZVcgLyAyO1xuICAgIGNvbnN0IHB5ID0gMjAwO1xuICAgIGNvbnN0IGJvcmRlckNvbG9yID0gIWVuZXJnaXplZFxuICAgICAgPyAweGVmNDQ0NFxuICAgICAgOiBoZWF0ID4gMC41XG4gICAgICA/IDB4Zjk3MzE2XG4gICAgICA6IGhlYXQgPiAwLjJcbiAgICAgID8gMHhmYmJmMjRcbiAgICAgIDogMHgzOGJkZjg7XG4gICAgdGhpcy5saW5lTG9zc1BsYXRlR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5saW5lTG9zc1BsYXRlR2Z4LmZpbGxTdHlsZSgweDBiMTMyMiwgMC45KTtcbiAgICB0aGlzLmxpbmVMb3NzUGxhdGVHZnguZmlsbFJvdW5kZWRSZWN0KHB4LCBweSwgcGxhdGVXLCBwbGF0ZUgsIDEwKTtcbiAgICB0aGlzLmxpbmVMb3NzUGxhdGVHZngubGluZVN0eWxlKDIsIGJvcmRlckNvbG9yLCAwLjkpO1xuICAgIHRoaXMubGluZUxvc3NQbGF0ZUdmeC5zdHJva2VSb3VuZGVkUmVjdChweCwgcHksIHBsYXRlVywgcGxhdGVILCAxMCk7XG5cbiAgICB0aGlzLmxpbmVMb3NzVGl0bGVUZXh0LnNldENvbG9yKGhlYXQgPiAwLjUgPyAnI2ZiOTIzYycgOiAnIzdkZDNmYycpO1xuICAgIGlmIChhbnlUcmlwcGVkKSB7XG4gICAgICB0aGlzLmxpbmVMb3NzVmFsdWVUZXh0LnNldFRleHQoJ0xJTkUgT1BFTiBcdTIwMTQgUkVTRVQgVFJJUFBFRCBCUkVBS0VSJykuc2V0Q29sb3IoJyNmODcxNzEnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5saW5lTG9zc1ZhbHVlVGV4dFxuICAgICAgICAuc2V0VGV4dChcbiAgICAgICAgICBgJHtNYXRoLnJvdW5kKHQubGluZVZvbHRhZ2VLdil9IGtWIHwgJHtNYXRoLnJvdW5kKHQubGluZUN1cnJlbnRBKX0gQSB8IElcdTAwQjJSIC0ke3QubGluZUxvc3NNdy50b0ZpeGVkKDEpfSBNV2BcbiAgICAgICAgKVxuICAgICAgICAuc2V0Q29sb3IoaGVhdCA+IDAuNSA/ICcjZmNhNWE1JyA6IGhlYXQgPiAwLjIgPyAnI2ZkZTY4YScgOiAnIzZlZTdiNycpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2FtcGxlQ2F0ZW5hcnkoXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBzYWc6IG51bWJlcixcbiAgICB1OiBudW1iZXJcbiAgKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCB4ID0geDEgKyAoeDIgLSB4MSkgKiB1O1xuICAgIGNvbnN0IHkgPSB5MSArICh5MiAtIHkxKSAqIHUgKyBNYXRoLnNpbih1ICogTWF0aC5QSSkgKiBzYWc7XG4gICAgcmV0dXJuIHsgeCwgeSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzdHJva2VDYXRlbmFyeShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBzYWc6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGNvbnN0IHNlZ3MgPSAxMjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzZWdzOyBpKyspIHtcbiAgICAgIGNvbnN0IHB0ID0gdGhpcy5zYW1wbGVDYXRlbmFyeSh4MSwgeTEsIHgyLCB5Miwgc2FnLCBpIC8gc2Vncyk7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8ocHQueCwgcHQueSk7XG4gICAgICBlbHNlIGcubGluZVRvKHB0LngsIHB0LnkpO1xuICAgIH1cbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVG93bldpbmRvd3MoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudG93bkdsb3dHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHQgPSB0aGlzLnNpbS50ZWxlbWV0cnk7XG4gICAgY29uc3QgcmF0aW8gPSB0LmRlbWFuZE13ID4gMCA/IE1hdGgubWluKDEsIHQuZGVsaXZlcmVkTXcgLyB0LmRlbWFuZE13KSA6IDE7XG5cbiAgICAvLyBDb29yZGluYXRlcyByZWxhdGl2ZSB0byBUT1dOX1BPUyBtYXRjaGluZyB0aGUgd2luZG93cyBvbiB0b3duX3ZpbGxhZ2UucG5nXG4gICAgY29uc3Qgd2luZG93czogQXJyYXk8W251bWJlciwgbnVtYmVyLCBudW1iZXIsIG51bWJlcl0+ID0gW1xuICAgICAgWy03NiwgMjIsIDEyLCAxMV0sXG4gICAgICBbLTU2LCAyMiwgMTIsIDExXSxcbiAgICAgIFstMzQsIDI0LCAxMCwgMTBdLFxuICAgICAgWy0xNiwgMjQsIDEwLCAxMF0sXG4gICAgICBbLTQ4LCAtMTgsIDIyLCAxMF0sXG4gICAgICBbLTQ2LCAtMzQsIDEyLCAxMF0sXG4gICAgICBbMTIsIDEyLCAxMiwgMTJdLFxuICAgICAgWzQyLCAtMzIsIDEwLCAxNF0sXG4gICAgICBbMzQsIC04LCAxMiwgMTJdLFxuICAgICAgWzU2LCAtOCwgMTIsIDEyXSxcbiAgICAgIFs2NCwgMjYsIDEyLCAxMl0sXG4gICAgICBbODQsIDI2LCAxMiwgMTJdLFxuICAgIF07XG5cbiAgICBjb25zdCBsaXRDb3VudCA9IE1hdGgucm91bmQocmF0aW8gKiB3aW5kb3dzLmxlbmd0aCk7XG5cbiAgICBpZiAobGl0Q291bnQgPiAwKSB7XG4gICAgICAvLyBTb2Z0IGFtYmllbnQgZ29sZGVuIHZhbGxleSB2aWxsYWdlIGdsb3dcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmJiZjI0LCAwLjE0ICogcmF0aW8pO1xuICAgICAgZy5maWxsRWxsaXBzZShUT1dOX1BPUy54LCBUT1dOX1BPUy55ICsgOCwgMjQwLCAxMTApO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgd2luZG93cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgW2R4LCBkeSwgdywgaF0gPSB3aW5kb3dzW2ldO1xuICAgICAgaWYgKGkgPCBsaXRDb3VudCkge1xuICAgICAgICBjb25zdCBmbGlja2VyID1cbiAgICAgICAgICByYXRpbyA8IDAuODUgPyAwLjcyICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDE2ICsgaSAqIDIuMSkgKiAwLjI1IDogMC45NTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZGUwNDcsIGZsaWNrZXIpO1xuICAgICAgICBnLmZpbGxSZWN0KFRPV05fUE9TLnggKyBkeCwgVE9XTl9QT1MueSArIGR5LCB3LCBoKTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmNTllMGIsIDAuMzIgKiBmbGlja2VyKTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKFRPV05fUE9TLnggKyBkeCArIHcgLyAyLCBUT1dOX1BPUy55ICsgZHkgKyBoIC8gMiwgMTQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHBjdCA9IE1hdGgucm91bmQocmF0aW8gKiAxMDApO1xuICAgIGlmIChwY3QgPj0gOTgpIHtcbiAgICAgIHRoaXMudG93blN0YXR1c1RleHQuc2V0VGV4dCgnMTAwJSBQT1dFUkVEJykuc2V0Q29sb3IoJyMzNGQzOTknKTtcbiAgICB9IGVsc2UgaWYgKHBjdCA+IDApIHtcbiAgICAgIHRoaXMudG93blN0YXR1c1RleHQuc2V0VGV4dChgJHtwY3R9JSBCUk9XTk9VVGApLnNldENvbG9yKCcjZmJiZjI0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudG93blN0YXR1c1RleHQuc2V0VGV4dCgnQkxBQ0tPVVQgXHUyMDE0IERBUksnKS5zZXRDb2xvcignI2Y4NzE3MScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQnJlYWtlcnNBbmRUcmFuc2Zvcm1lcnMoKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuc2ltLnRlbGVtZXRyeTtcblxuICAgIC8vIFN0ZXAtVXAgcmVhZG91dFxuICAgIHRoaXMuc3RlcFVwUmF0aW9UZXh0LnNldFRleHQoYCR7U1RFUF9VUF9SQVRJT1NbdGhpcy5zaW0uc3RlcFVwSW5kZXhdfVx1MDBEN2ApO1xuICAgIHRoaXMuc3RlcFVwVm9sdFRleHQuc2V0VGV4dChgTElORTogJHtNYXRoLnJvdW5kKHQubGluZVZvbHRhZ2VLdil9IGtWYCk7XG4gICAgdGhpcy5zdGVwVXBWb2x0VGV4dC5zZXRDb2xvcih0LmxpbmVWb2x0YWdlS3YgPiA0MTAgPyAnI2Y4NzE3MScgOiAnI2UyZThmMCcpO1xuXG4gICAgLy8gU3RlcC1Eb3duIHJlYWRvdXRcbiAgICB0aGlzLnN0ZXBEb3duUmF0aW9UZXh0LnNldFRleHQoYDEvJHtTVEVQX0RPV05fREVOT01TW3RoaXMuc2ltLnN0ZXBEb3duSW5kZXhdfWApO1xuICAgIGNvbnN0IHRvd25Db2xvciA9XG4gICAgICB0LnRvd25Wb2x0YWdlU3RhdHVzID09PSAnaGlnaCdcbiAgICAgICAgPyAnI2Y4NzE3MSdcbiAgICAgICAgOiB0LnRvd25Wb2x0YWdlU3RhdHVzID09PSAnbG93J1xuICAgICAgICA/ICcjZmJiZjI0J1xuICAgICAgICA6ICcjNmVlN2I3JztcbiAgICBjb25zdCB0b3duSGludCA9XG4gICAgICB0LnRvd25Wb2x0YWdlU3RhdHVzID09PSAnaGlnaCdcbiAgICAgICAgPyAnIEhJR0ghJ1xuICAgICAgICA6IHQudG93blZvbHRhZ2VTdGF0dXMgPT09ICdsb3cnXG4gICAgICAgID8gJyBMT1chJ1xuICAgICAgICA6ICcgT0snO1xuICAgIHRoaXMuc3RlcERvd25Wb2x0VGV4dFxuICAgICAgLnNldFRleHQoYFRPV046ICR7dC50b3duVm9sdGFnZUt2LnRvRml4ZWQoMSl9a1Yke3Rvd25IaW50fWApXG4gICAgICAuc2V0Q29sb3IodG93bkNvbG9yKTtcblxuICAgIC8vIDMgQ2lyY3VpdCBCcmVha2Vyc1xuICAgIGZvciAoY29uc3QgaWQgb2YgWydnZW4nLCAnbGluZScsICd0b3duJ10gYXMgQnJlYWtlcklkW10pIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLnNpbS5icmVha2Vyc1tpZF07XG4gICAgICBjb25zdCBidG4gPSB0aGlzLmJyZWFrZXJCdXR0b25zW2lkXTtcbiAgICAgIGlmIChiLnRyaXBwZWQpIHtcbiAgICAgICAgY29uc3QgZmxhc2ggPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMTIpID4gMDtcbiAgICAgICAgdGhpcy5zdHlsZUJ1dHRvbihidG4sIGZsYXNoID8gMHg5OTFiMWIgOiAweDdmMWQxZCwgZmxhc2ggPyAweGZjYTVhNSA6IDB4ZWY0NDQ0KTtcbiAgICAgICAgYnRuLnN1YmxhYmVsPy5zZXRUZXh0KCdUUklQISBUQVAnKS5zZXRDb2xvcignI2ZlZjA4YScpO1xuICAgICAgfSBlbHNlIGlmIChiLndhcm5pbmdQcm9ncmVzcyA+IDAuMDUpIHtcbiAgICAgICAgY29uc3QgZmxhc2ggPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMTQpID4gMDtcbiAgICAgICAgdGhpcy5zdHlsZUJ1dHRvbihidG4sIGZsYXNoID8gMHg3ODM1MGYgOiAweDQ1MWEwMywgMHhmYmJmMjQpO1xuICAgICAgICBidG4uc3VibGFiZWw/LnNldFRleHQoJ1NVUkdFIScpLnNldENvbG9yKCcjZmRlMDQ3Jyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0eWxlQnV0dG9uKGJ0biwgMHgwZjI5MjIsIDB4MTBiOTgxKTtcbiAgICAgICAgYnRuLnN1YmxhYmVsPy5zZXRUZXh0KCdDTE9TRUQnKS5zZXRDb2xvcignIzZlZTdiNycpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVG9wSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLnNpbS50ZWxlbWV0cnk7XG4gICAgY29uc3QgaCA9IHRoaXMuaHVkTGF5b3V0O1xuXG4gICAgLy8gRGVsaXZlcmVkIHZzIERlbWFuZFxuICAgIHRoaXMuaHVkRGVsaXZlcmVkVGV4dFxuICAgICAgLnNldFRleHQoYE9VVDogJHtNYXRoLnJvdW5kKHQuZGVsaXZlcmVkTXcpfSBNV2ApXG4gICAgICAuc2V0Q29sb3IodC5pc0RlZmljaXQgPyAnI2Y4NzE3MScgOiAnIzM0ZDM5OScpO1xuICAgIHRoaXMuaHVkRGVtYW5kVGV4dC5zZXRUZXh0KGBERU1BTkQ6ICR7TWF0aC5yb3VuZCh0LmRlbWFuZE13KX0gTVdgKTtcblxuICAgIC8vIFN0YWJpbGl0eSBiYXJcbiAgICBjb25zdCBzdGFiUGN0ID0gTWF0aC5yb3VuZCh0LnN0YWJpbGl0eSk7XG4gICAgdGhpcy5odWRTdGFiaWxpdHlMYWJlbFxuICAgICAgLnNldFRleHQoYFNUQUJJTElUWSAke3N0YWJQY3R9JSR7dC5pc0RlZmljaXQgPyAnIChEUkFJTklORyEpJyA6ICcnfWApXG4gICAgICAuc2V0Q29sb3Ioc3RhYlBjdCA8IDM1ID8gJyNmODcxNzEnIDogdC5pc0RlZmljaXQgPyAnI2ZiYmYyNCcgOiAnI2UyZThmMCcpO1xuXG4gICAgY29uc3QgZyA9IHRoaXMuaHVkU3RhYmlsaXR5QmFyR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCBiYXJIID0gaC5jb21wYWN0ID8gMTEgOiAxNDtcbiAgICBnLmZpbGxTdHlsZSgweDFlMjkzYiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoaC5zdGFiWCwgaC5zdGFiWSwgaC5zdGFiVywgYmFySCwgNSk7XG4gICAgY29uc3QgZmlsbENvbG9yID0gc3RhYlBjdCA8IDM1ID8gMHhlZjQ0NDQgOiBzdGFiUGN0IDwgNjUgPyAweGY1OWUwYiA6IDB4MTBiOTgxO1xuICAgIGNvbnN0IGZpbGxXID0gTWF0aC5tYXgoMCwgKHQuc3RhYmlsaXR5IC8gMTAwKSAqIGguc3RhYlcpO1xuICAgIGlmIChmaWxsVyA+IDIpIHtcbiAgICAgIGcuZmlsbFN0eWxlKGZpbGxDb2xvciwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChoLnN0YWJYLCBoLnN0YWJZLCBmaWxsVywgYmFySCwgNSk7XG4gICAgfVxuICAgIGcubGluZVN0eWxlKDEuNSwgMHg2NDc0OGIsIDAuODUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoaC5zdGFiWCwgaC5zdGFiWSwgaC5zdGFiVywgYmFySCwgNSk7XG5cbiAgICAvLyBTaGlmdCBjbG9jayAmIHJlbWFpbmluZyB0aW1lXG4gICAgY29uc3QgcmVtTWluID0gTWF0aC5mbG9vcih0LnNoaWZ0UmVtYWluaW5nIC8gNjApO1xuICAgIGNvbnN0IHJlbVNlYyA9IE1hdGguZmxvb3IodC5zaGlmdFJlbWFpbmluZyAlIDYwKTtcbiAgICB0aGlzLmh1ZENsb2NrVGV4dC5zZXRUZXh0KFxuICAgICAgYCR7dC5jbG9ja1RleHR9ICB8ICAke3JlbU1pbn06JHtTdHJpbmcocmVtU2VjKS5wYWRTdGFydCgyLCAnMCcpfSBMRUZUYFxuICAgICk7XG5cbiAgICAvLyBEZW1hbmQgRm9yZWNhc3QgU3BhcmtsaW5lXG4gICAgY29uc3Qgc2cgPSB0aGlzLmh1ZFNwYXJrbGluZUdmeDtcbiAgICBzZy5jbGVhcigpO1xuICAgIHNnLmZpbGxTdHlsZSgweDBmMTcyYSwgMC45KTtcbiAgICBzZy5maWxsUm91bmRlZFJlY3QoaC5zcGFya1gsIGguc3BhcmtZLCBoLnNwYXJrVywgaC5zcGFya0gsIDUpO1xuICAgIHNnLmxpbmVTdHlsZSgxLCAweDMzNDE1NSwgMSk7XG4gICAgc2cuc3Ryb2tlUm91bmRlZFJlY3QoaC5zcGFya1gsIGguc3BhcmtZLCBoLnNwYXJrVywgaC5zcGFya0gsIDUpO1xuXG4gICAgY29uc3Qgc2FtcGxlcyA9IDI0O1xuICAgIHNnLmxpbmVTdHlsZSgyLCAweGY1OWUwYiwgMC44NSk7XG4gICAgc2cuYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc2FtcGxlczsgaSsrKSB7XG4gICAgICBjb25zdCBmcmFjID0gaSAvIHNhbXBsZXM7XG4gICAgICBjb25zdCBkID0gdGhpcy5zaW0uc2FtcGxlRGVtYW5kQ3VydmUoZnJhYyAqIHQuc2hpZnREdXJhdGlvbik7XG4gICAgICBjb25zdCBzeCA9IGguc3BhcmtYICsgNCArIGZyYWMgKiAoaC5zcGFya1cgLSA4KTtcbiAgICAgIGNvbnN0IHN5ID0gaC5zcGFya1kgKyBoLnNwYXJrSCAtIDQgLSAoKGQgLSAzNSkgLyAxMTUpICogKGguc3BhcmtIIC0gOCk7XG4gICAgICBpZiAoaSA9PT0gMCkgc2cubW92ZVRvKHN4LCBzeSk7XG4gICAgICBlbHNlIHNnLmxpbmVUbyhzeCwgc3kpO1xuICAgIH1cbiAgICBzZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBDdXJyZW50IHBvc2l0aW9uIG1hcmtlciBvbiBzcGFya2xpbmVcbiAgICBjb25zdCBub3dGcmFjID0gdC5zaGlmdEVsYXBzZWQgLyB0LnNoaWZ0RHVyYXRpb247XG4gICAgY29uc3Qgbm93WCA9IGguc3BhcmtYICsgNCArIG5vd0ZyYWMgKiAoaC5zcGFya1cgLSA4KTtcbiAgICBjb25zdCBub3dZID1cbiAgICAgIGguc3BhcmtZICsgaC5zcGFya0ggLSA0IC0gKCh0LmRlbWFuZE13IC0gMzUpIC8gMTE1KSAqIChoLnNwYXJrSCAtIDgpO1xuICAgIHNnLmZpbGxTdHlsZSgweDM4YmRmOCwgMSk7XG4gICAgc2cuZmlsbENpcmNsZShub3dYLCBub3dZLCA0KTtcblxuICAgIC8vIFNjb3JlICYgZWZmaWNpZW5jeVxuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFRleHQoYFNDT1JFOiAke01hdGgucm91bmQodC5zY29yZSl9YCk7XG4gICAgdGhpcy5odWRFZmZUZXh0XG4gICAgICAuc2V0VGV4dChgRUZGOiAke3QuZWZmaWNpZW5jeVBjdH0lYClcbiAgICAgIC5zZXRDb2xvcih0LmVmZmljaWVuY3lQY3QgPj0gODIgPyAnIzM0ZDM5OScgOiB0LmVmZmljaWVuY3lQY3QgPj0gNjAgPyAnI2ZiYmYyNCcgOiAnI2Y4NzE3MScpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJCYW5uZXIoKTogdm9pZCB7XG4gICAgY29uc3QgbXNnID0gdGhpcy5zaW0uc3RhdHVzQmFubmVyO1xuICAgIGlmICghbXNnIHx8IHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmJhbm5lckNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmJhbm5lclRleHQuc2V0VGV4dChtc2cpO1xuICAgIGNvbnN0IHBhZFcgPSBNYXRoLm1pbih0aGlzLmh1ZExheW91dC53aWR0aCAtIDMyLCB0aGlzLmJhbm5lclRleHQud2lkdGggKyAzMik7XG4gICAgY29uc3QgcGFkSCA9IDMwO1xuICAgIHRoaXMuYmFubmVyQmcuY2xlYXIoKTtcbiAgICB0aGlzLmJhbm5lckJnLmZpbGxTdHlsZSgweDBmMTcyYSwgMC45Mik7XG4gICAgdGhpcy5iYW5uZXJCZy5maWxsUm91bmRlZFJlY3QoLXBhZFcgLyAyLCAtcGFkSCAvIDIsIHBhZFcsIHBhZEgsIDgpO1xuICAgIHRoaXMuYmFubmVyQmcubGluZVN0eWxlKDIsIDB4ZjU5ZTBiLCAwLjkpO1xuICAgIHRoaXMuYmFubmVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBhZFcgLyAyLCAtcGFkSCAvIDIsIHBhZFcsIHBhZEgsIDgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkJ1cnN0KHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3Qgc3BkID0gNDUgKyBNYXRoLnJhbmRvbSgpICogMTEwO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGEpICogc3BkIC0gMjAsXG4gICAgICAgIGxpZmU6IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgbWF4TGlmZTogMC43LFxuICAgICAgICBjb2xvcixcbiAgICAgICAgcmFkaXVzOiAzICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogZHQ7XG4gICAgICBwLnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC52eSArPSAxMjAgKiBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclBhcnRpY2xlcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5meEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucGFydGljbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIHAubGlmZSAvIHAubWF4TGlmZSk7XG4gICAgICBnLmZpbGxTdHlsZShwLmNvbG9yLCBhbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUocC54LCBwLnksIHAucmFkaXVzICogYWxwaGEpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdtYWduZXQnXG4gIHwgJ2xvZ19jbGVhcidcbiAgfCAnYnJlYWtlcl90cmlwJ1xuICB8ICdicmVha2VyX3Jlc2V0J1xuICB8ICdhbGFybSdcbiAgfCAndmljdG9yeSc7XG5cbmV4cG9ydCBjbGFzcyBHcmlkQXVkaW8ge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1bTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNmeCA9IG5ldyBNYXA8U2Z4S2V5LCBIb3dsPigpO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdEFsYXJtVGltZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL2JnbV9ncmlkLm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4zNCxcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICB0aGlzLmh1bSA9IG5ldyBIb3dsKHtcbiAgICAgIHNyYzogWydhc3NldHMvYXVkaW8vc2Z4X2h1bS53YXYnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuMCxcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICBjb25zdCBlbnRyaWVzOiBBcnJheTxbU2Z4S2V5LCBzdHJpbmcsIG51bWJlcl0+ID0gW1xuICAgICAgWydjbGljaycsICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsIDAuNDhdLFxuICAgICAgWydtYWduZXQnLCAnYXNzZXRzL2F1ZGlvL3NmeF9tYWduZXQud2F2JywgMC41NV0sXG4gICAgICBbJ2xvZ19jbGVhcicsICdhc3NldHMvYXVkaW8vc2Z4X2xvZ19jbGVhci53YXYnLCAwLjZdLFxuICAgICAgWydicmVha2VyX3RyaXAnLCAnYXNzZXRzL2F1ZGlvL3NmeF9icmVha2VyX3RyaXAud2F2JywgMC42NV0sXG4gICAgICBbJ2JyZWFrZXJfcmVzZXQnLCAnYXNzZXRzL2F1ZGlvL3NmeF9icmVha2VyX3Jlc2V0LndhdicsIDAuNjJdLFxuICAgICAgWydhbGFybScsICdhc3NldHMvYXVkaW8vc2Z4X2FsYXJtLndhdicsIDAuNDJdLFxuICAgICAgWyd2aWN0b3J5JywgJ2Fzc2V0cy9hdWRpby9zZnhfdmljdG9yeS53YXYnLCAwLjY1XSxcbiAgICBdO1xuXG4gICAgZm9yIChjb25zdCBba2V5LCBzcmMsIHZvbHVtZV0gb2YgZW50cmllcykge1xuICAgICAgdGhpcy5zZnguc2V0KFxuICAgICAgICBrZXksXG4gICAgICAgIG5ldyBIb3dsKHtcbiAgICAgICAgICBzcmM6IFtzcmNdLFxuICAgICAgICAgIHZvbHVtZSxcbiAgICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgICB9KVxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgaWYgKEhvd2xlci5jdHggJiYgSG93bGVyLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgdm9pZCBIb3dsZXIuY3R4LnJlc3VtZSgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGF1dG9wbGF5IGVycm9yc1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuaHVtICYmICF0aGlzLmh1bS5wbGF5aW5nKCkpIHtcbiAgICAgIHRoaXMuaHVtLnBsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheShrZXk6IFNmeEtleSk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCB8fCB0aGlzLm11dGVkKSByZXR1cm47XG4gICAgaWYgKGtleSA9PT0gJ2FsYXJtJykge1xuICAgICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICBpZiAobm93IC0gdGhpcy5sYXN0QWxhcm1UaW1lIDwgMTQwMCkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXN0QWxhcm1UaW1lID0gbm93O1xuICAgIH1cbiAgICBjb25zdCBzb3VuZCA9IHRoaXMuc2Z4LmdldChrZXkpO1xuICAgIGlmIChzb3VuZCkge1xuICAgICAgc291bmQucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVUdXJiaW5lSHVtKGF2Z1JwbU5vcm06IG51bWJlciwgYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLmh1bSkgcmV0dXJuO1xuICAgIGNvbnN0IHRhcmdldFZvbCA9IGFjdGl2ZSAmJiAhdGhpcy5tdXRlZCA/IE1hdGgubWluKDAuMjIsIGF2Z1JwbU5vcm0gKiAwLjIpIDogMDtcbiAgICB0aGlzLmh1bS52b2x1bWUodGFyZ2V0Vm9sKTtcbiAgICBjb25zdCByYXRlID0gMC43MiArIGF2Z1JwbU5vcm0gKiAwLjU1O1xuICAgIHRoaXMuaHVtLnJhdGUocmF0ZSk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm11dGVkID0gIXRoaXMubXV0ZWQ7XG4gICAgSG93bGVyLm11dGUodGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHtcbiAgQnJlYWtlcklkLFxuICBCcmVha2VyU3RhdGUsXG4gIEdhbWVTY3JlZW4sXG4gIEdyaWRUZWxlbWV0cnksXG4gIExvZ09ic3RhY2xlLFxuICBNYWduZXRMZXZlbCxcbiAgVHVyYmluZVN0YXRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTVEVQX1VQX1JBVElPUyA9IFsxLCA1LCAxMCwgMjAsIDMwXSBhcyBjb25zdDtcbmV4cG9ydCBjb25zdCBTVEVQX0RPV05fREVOT01TID0gWzUsIDEwLCAyMCwgMzAsIDQwXSBhcyBjb25zdDtcbmV4cG9ydCBjb25zdCBNQUdORVRfVEVTTEE6IFJlY29yZDxNYWduZXRMZXZlbCwgbnVtYmVyPiA9IHtcbiAgMDogMC4wLFxuICAxOiAxLjAsXG4gIDI6IDEuNTUsXG59O1xuXG5jb25zdCBMSU5FX1JFU0lTVEFOQ0VfT0hNID0gMTIuMDtcbmNvbnN0IFNISUZUX0RVUkFUSU9OX1NFQyA9IDEyMDtcblxuZXhwb3J0IGludGVyZmFjZSBTaW1DYWxsYmFja3Mge1xuICBvbkJyZWFrZXJUcmlwPzogKGJyZWFrZXI6IEJyZWFrZXJTdGF0ZSkgPT4gdm9pZDtcbiAgb25Mb2dKYW0/OiAodHVyYmluZUlkOiAwIHwgMSkgPT4gdm9pZDtcbiAgb25CbGFja291dFdhcm5pbmc/OiAoKSA9PiB2b2lkO1xuICBvblNoaWZ0RW5kPzogKHZpY3Rvcnk6IGJvb2xlYW4pID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBHcmlkU2ltdWxhdGlvbiB7XG4gIHB1YmxpYyBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwdWJsaWMgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHVibGljIHR1cmJpbmVzOiBbVHVyYmluZVN0YXRlLCBUdXJiaW5lU3RhdGVdO1xuICBwdWJsaWMgbG9nczogTG9nT2JzdGFjbGVbXSA9IFtdO1xuICBwdWJsaWMgYnJlYWtlcnM6IFJlY29yZDxCcmVha2VySWQsIEJyZWFrZXJTdGF0ZT47XG5cbiAgcHVibGljIHN0ZXBVcEluZGV4ID0gMTsgLy8gNXggZGVmYXVsdFxuICBwdWJsaWMgc3RlcERvd25JbmRleCA9IDA7IC8vIDEvNSBkZWZhdWx0XG5cbiAgcHVibGljIHRlbGVtZXRyeTogR3JpZFRlbGVtZXRyeTtcbiAgcHVibGljIHN0YXR1c0Jhbm5lciA9ICcnO1xuICBwdWJsaWMgc3RhdHVzQmFubmVyVGltZXIgPSAwO1xuXG4gIHByaXZhdGUgbmV4dExvZ0lkID0gMTtcbiAgcHJpdmF0ZSBsb2dTcGF3blRpbWVyID0gNS41O1xuICBwcml2YXRlIHN1cmdlRXZlbnRUaW1lciA9IDI4O1xuICBwcml2YXRlIGVmZmljaWVuY3lBY2N1bSA9IDA7XG4gIHByaXZhdGUgZWZmaWNpZW5jeVNhbXBsZXMgPSAwO1xuICBwcml2YXRlIGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogU2ltQ2FsbGJhY2tzID0ge30pIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLnR1cmJpbmVzID0gdGhpcy5jcmVhdGVJbml0aWFsVHVyYmluZXMoKTtcbiAgICB0aGlzLmJyZWFrZXJzID0gdGhpcy5jcmVhdGVJbml0aWFsQnJlYWtlcnMoKTtcbiAgICB0aGlzLnRlbGVtZXRyeSA9IHRoaXMuY3JlYXRlSW5pdGlhbFRlbGVtZXRyeSgpO1xuICAgIHRoaXMucmVjb21wdXRlRWxlY3RyaWNhbCgwKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSW5pdGlhbFR1cmJpbmVzKCk6IFtUdXJiaW5lU3RhdGUsIFR1cmJpbmVTdGF0ZV0ge1xuICAgIHJldHVybiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAwLFxuICAgICAgICBsYWJlbDogJ1RVUkJJTkUgQScsXG4gICAgICAgIHJwbTogMzAwLFxuICAgICAgICB0YXJnZXRScG06IDMwMCxcbiAgICAgICAgYW5nbGU6IDAsXG4gICAgICAgIG1hZ25ldExldmVsOiAxLFxuICAgICAgICBtYWduZXRpY0ZpZWxkVDogMS4wLFxuICAgICAgICBmbHV4UmF0ZVdiUzogMTIuMCxcbiAgICAgICAgaW5kdWNlZEt2OiAxMi4wLFxuICAgICAgICBwb3dlck13OiA1OCxcbiAgICAgICAgamFtbWVkQnlMb2dJZDogbnVsbCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAxLFxuICAgICAgICBsYWJlbDogJ1RVUkJJTkUgQicsXG4gICAgICAgIHJwbTogMzAwLFxuICAgICAgICB0YXJnZXRScG06IDMwMCxcbiAgICAgICAgYW5nbGU6IDAuOCxcbiAgICAgICAgbWFnbmV0TGV2ZWw6IDEsXG4gICAgICAgIG1hZ25ldGljRmllbGRUOiAxLjAsXG4gICAgICAgIGZsdXhSYXRlV2JTOiAxMi4wLFxuICAgICAgICBpbmR1Y2VkS3Y6IDEyLjAsXG4gICAgICAgIHBvd2VyTXc6IDU4LFxuICAgICAgICBqYW1tZWRCeUxvZ0lkOiBudWxsLFxuICAgICAgfSxcbiAgICBdO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsQnJlYWtlcnMoKTogUmVjb3JkPEJyZWFrZXJJZCwgQnJlYWtlclN0YXRlPiB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGdlbjogeyBpZDogJ2dlbicsIGxhYmVsOiAnR0VOJywgdHJpcHBlZDogZmFsc2UsIHJlYXNvbjogJycsIHdhcm5pbmdQcm9ncmVzczogMCB9LFxuICAgICAgbGluZTogeyBpZDogJ2xpbmUnLCBsYWJlbDogJ0xJTkUnLCB0cmlwcGVkOiBmYWxzZSwgcmVhc29uOiAnJywgd2FybmluZ1Byb2dyZXNzOiAwIH0sXG4gICAgICB0b3duOiB7IGlkOiAndG93bicsIGxhYmVsOiAnVE9XTicsIHRyaXBwZWQ6IGZhbHNlLCByZWFzb246ICcnLCB3YXJuaW5nUHJvZ3Jlc3M6IDAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVJbml0aWFsVGVsZW1ldHJ5KCk6IEdyaWRUZWxlbWV0cnkge1xuICAgIHJldHVybiB7XG4gICAgICBzaGlmdER1cmF0aW9uOiBTSElGVF9EVVJBVElPTl9TRUMsXG4gICAgICBzaGlmdEVsYXBzZWQ6IDAsXG4gICAgICBzaGlmdFJlbWFpbmluZzogU0hJRlRfRFVSQVRJT05fU0VDLFxuICAgICAgY2xvY2tUZXh0OiAnMTg6MDAnLFxuICAgICAgZGVtYW5kTXc6IDQ4LFxuICAgICAgZ2VuZXJhdGVkTXc6IDExNixcbiAgICAgIGxpbmVMb3NzTXc6IDQ0LjgsXG4gICAgICBkZWxpdmVyZWRNdzogNzEuMixcbiAgICAgIGVmZmljaWVuY3lQY3Q6IDYxLFxuICAgICAgZ2VuVm9sdGFnZUt2OiAxMi4wLFxuICAgICAgbGluZVZvbHRhZ2VLdjogNjAuMCxcbiAgICAgIGxpbmVDdXJyZW50QTogMTkzMyxcbiAgICAgIHRvd25Wb2x0YWdlS3Y6IDEyLjAsXG4gICAgICB0b3duVm9sdGFnZVN0YXR1czogJ29rJyxcbiAgICAgIHN0ZXBVcFJhdGlvOiBTVEVQX1VQX1JBVElPU1sxXSxcbiAgICAgIHN0ZXBEb3duRGVub206IFNURVBfRE9XTl9ERU5PTVNbMF0sXG4gICAgICBzdGFiaWxpdHk6IDEwMCxcbiAgICAgIGlzRGVmaWNpdDogZmFsc2UsXG4gICAgICBoZWF0UmF0aW86IDAuNjUsXG4gICAgICBzY29yZTogMCxcbiAgICAgIGxvZ3NDbGVhcmVkOiAwLFxuICAgICAgYnJlYWtlcnNSZXNldDogMCxcbiAgICAgIGF2Z0VmZmljaWVuY3lQY3Q6IDAsXG4gICAgICBwZWFrRGVsaXZlcmVkTXc6IDAsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldEZvck5ld1NoaWZ0KHN0YXJ0UGxheWluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gc3RhcnRQbGF5aW5nID8gJ3BsYXlpbmcnIDogJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMudHVyYmluZXMgPSB0aGlzLmNyZWF0ZUluaXRpYWxUdXJiaW5lcygpO1xuICAgIHRoaXMuYnJlYWtlcnMgPSB0aGlzLmNyZWF0ZUluaXRpYWxCcmVha2VycygpO1xuICAgIHRoaXMubG9ncyA9IFtdO1xuICAgIHRoaXMuc3RlcFVwSW5kZXggPSAxOyAvLyA1eFxuICAgIHRoaXMuc3RlcERvd25JbmRleCA9IDA7IC8vIDEvNVxuICAgIHRoaXMubmV4dExvZ0lkID0gMTtcbiAgICB0aGlzLmxvZ1NwYXduVGltZXIgPSA1LjU7XG4gICAgdGhpcy5zdXJnZUV2ZW50VGltZXIgPSAzMDtcbiAgICB0aGlzLmVmZmljaWVuY3lBY2N1bSA9IDA7XG4gICAgdGhpcy5lZmZpY2llbmN5U2FtcGxlcyA9IDA7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXIgPSBzdGFydFBsYXlpbmdcbiAgICAgID8gJ0VWRU5JTkcgU0hJRlQgU1RBUlRFRCBcdTIwMTQgU1RFUCBVUCBWT0xUQUdFIFRPIENVVCBJXHUwMEIyUiBMSU5FIExPU1MnXG4gICAgICA6ICcnO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyVGltZXIgPSBzdGFydFBsYXlpbmcgPyA1LjAgOiAwO1xuICAgIHRoaXMudGVsZW1ldHJ5ID0gdGhpcy5jcmVhdGVJbml0aWFsVGVsZW1ldHJ5KCk7XG4gICAgdGhpcy5yZWNvbXB1dGVFbGVjdHJpY2FsKDApO1xuICB9XG5cbiAgcHVibGljIHNhbXBsZURlbWFuZEN1cnZlKGVsYXBzZWRTZWM6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3QgdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNISUZUX0RVUkFUSU9OX1NFQywgZWxhcHNlZFNlYykpO1xuICAgIGNvbnN0IG5vcm0gPSB0IC8gU0hJRlRfRFVSQVRJT05fU0VDO1xuICAgIC8vIEV2ZW5pbmcgcGVhayBjdXJ2ZTogMTg6MDAgKDQ4IE1XKSAtPiAyMDoxNSBwZWFrICgxMzIgTVcpIC0+IDIyOjAwICg3OCBNVylcbiAgICBpZiAobm9ybSA8IDAuMTgpIHtcbiAgICAgIGNvbnN0IGsgPSBub3JtIC8gMC4xODtcbiAgICAgIHJldHVybiA0OCArIGsgKiAyMDsgLy8gNDggLT4gNjhcbiAgICB9XG4gICAgaWYgKG5vcm0gPCAwLjUpIHtcbiAgICAgIGNvbnN0IGsgPSAobm9ybSAtIDAuMTgpIC8gMC4zMjtcbiAgICAgIHJldHVybiA2OCArIGsgKiA0NDsgLy8gNjggLT4gMTEyXG4gICAgfVxuICAgIGlmIChub3JtIDwgMC43Mikge1xuICAgICAgY29uc3QgayA9IChub3JtIC0gMC41KSAvIDAuMjI7XG4gICAgICByZXR1cm4gMTEyICsgTWF0aC5zaW4oayAqIE1hdGguUEkgKiAwLjY1KSAqIDIyOyAvLyBwZWFrcyBhdCB+MTM0IE1XXG4gICAgfVxuICAgIGNvbnN0IGsgPSAobm9ybSAtIDAuNzIpIC8gMC4yODtcbiAgICByZXR1cm4gMTMxIC0gayAqIDUzOyAvLyAxMzEgLT4gNzggTVcgd2luZC1kb3duXG4gIH1cblxuICBwdWJsaWMgY3ljbGVNYWduZXQodHVyYmluZUlkOiAwIHwgMSk6IE1hZ25ldExldmVsIHtcbiAgICBjb25zdCB0ID0gdGhpcy50dXJiaW5lc1t0dXJiaW5lSWRdO1xuICAgIGNvbnN0IG5leHQgPSAoKHQubWFnbmV0TGV2ZWwgKyAxKSAlIDMpIGFzIE1hZ25ldExldmVsO1xuICAgIHQubWFnbmV0TGV2ZWwgPSBuZXh0O1xuICAgIHQubWFnbmV0aWNGaWVsZFQgPSBNQUdORVRfVEVTTEFbbmV4dF07XG4gICAgdGhpcy5yZWNvbXB1dGVFbGVjdHJpY2FsKDApO1xuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgcHVibGljIGFkanVzdFN0ZXBVcChkZWx0YTogLTEgfCAxKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9IE1hdGgubWF4KDAsIE1hdGgubWluKFNURVBfVVBfUkFUSU9TLmxlbmd0aCAtIDEsIHRoaXMuc3RlcFVwSW5kZXggKyBkZWx0YSkpO1xuICAgIGlmIChuZXh0ID09PSB0aGlzLnN0ZXBVcEluZGV4KSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5zdGVwVXBJbmRleCA9IG5leHQ7XG4gICAgdGhpcy5yZWNvbXB1dGVFbGVjdHJpY2FsKDApO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGFkanVzdFN0ZXBEb3duKGRlbHRhOiAtMSB8IDEpOiBib29sZWFuIHtcbiAgICBjb25zdCBuZXh0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oU1RFUF9ET1dOX0RFTk9NUy5sZW5ndGggLSAxLCB0aGlzLnN0ZXBEb3duSW5kZXggKyBkZWx0YSkpO1xuICAgIGlmIChuZXh0ID09PSB0aGlzLnN0ZXBEb3duSW5kZXgpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnN0ZXBEb3duSW5kZXggPSBuZXh0O1xuICAgIHRoaXMucmVjb21wdXRlRWxlY3RyaWNhbCgwKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckxvZyhsb2dJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5sb2dzLmZpbmRJbmRleCgobCkgPT4gbC5pZCA9PT0gbG9nSWQgJiYgIWwuY2xlYXJlZCk7XG4gICAgaWYgKGlkeCA9PT0gLTEpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBsb2cgPSB0aGlzLmxvZ3NbaWR4XTtcbiAgICBsb2cuY2xlYXJlZCA9IHRydWU7XG4gICAgY29uc3QgdHVyYmluZSA9IHRoaXMudHVyYmluZXNbbG9nLmxhbmVdO1xuICAgIGlmICh0dXJiaW5lLmphbW1lZEJ5TG9nSWQgPT09IGxvZy5pZCkge1xuICAgICAgdHVyYmluZS5qYW1tZWRCeUxvZ0lkID0gbnVsbDtcbiAgICAgIHR1cmJpbmUudGFyZ2V0UnBtID0gMzAwO1xuICAgIH1cbiAgICB0aGlzLmxvZ3Muc3BsaWNlKGlkeCwgMSk7XG4gICAgdGhpcy50ZWxlbWV0cnkubG9nc0NsZWFyZWQgKz0gMTtcbiAgICB0aGlzLnRlbGVtZXRyeS5zY29yZSArPSBsb2cuamFtbWVkID8gMzUgOiA1MDtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldEJyZWFrZXIoaWQ6IEJyZWFrZXJJZCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGIgPSB0aGlzLmJyZWFrZXJzW2lkXTtcbiAgICBpZiAoIWIudHJpcHBlZCkgcmV0dXJuIGZhbHNlO1xuICAgIGIudHJpcHBlZCA9IGZhbHNlO1xuICAgIGIucmVhc29uID0gJyc7XG4gICAgYi53YXJuaW5nUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMudGVsZW1ldHJ5LmJyZWFrZXJzUmVzZXQgKz0gMTtcbiAgICB0aGlzLnRlbGVtZXRyeS5zY29yZSArPSAyNTtcbiAgICB0aGlzLnJlY29tcHV0ZUVsZWN0cmljYWwoMCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcXVpY2tBY3Rpb24oKTogeyBraW5kOiAnYnJlYWtlcicgfCAnbG9nJyB8ICdub25lJzsgaWQ/OiBzdHJpbmcgfCBudW1iZXIgfSB7XG4gICAgZm9yIChjb25zdCBpZCBvZiBbJ2dlbicsICdsaW5lJywgJ3Rvd24nXSBhcyBCcmVha2VySWRbXSkge1xuICAgICAgaWYgKHRoaXMuYnJlYWtlcnNbaWRdLnRyaXBwZWQpIHtcbiAgICAgICAgdGhpcy5yZXNldEJyZWFrZXIoaWQpO1xuICAgICAgICByZXR1cm4geyBraW5kOiAnYnJlYWtlcicsIGlkIH07XG4gICAgICB9XG4gICAgfVxuICAgIC8vIENsZWFyIGphbW1lZCBsb2cgZmlyc3QsIGVsc2UgcmlnaHRtb3N0IGZsb2F0aW5nIGxvZ1xuICAgIGNvbnN0IGphbW1lZCA9IHRoaXMubG9ncy5maW5kKChsKSA9PiBsLmphbW1lZCk7XG4gICAgaWYgKGphbW1lZCkge1xuICAgICAgdGhpcy5jbGVhckxvZyhqYW1tZWQuaWQpO1xuICAgICAgcmV0dXJuIHsga2luZDogJ2xvZycsIGlkOiBqYW1tZWQuaWQgfTtcbiAgICB9XG4gICAgaWYgKHRoaXMubG9ncy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBuZWFyZXN0ID0gdGhpcy5sb2dzLnJlZHVjZSgoYSwgYikgPT4gKGEueCA+IGIueCA/IGEgOiBiKSk7XG4gICAgICB0aGlzLmNsZWFyTG9nKG5lYXJlc3QuaWQpO1xuICAgICAgcmV0dXJuIHsga2luZDogJ2xvZycsIGlkOiBuZWFyZXN0LmlkIH07XG4gICAgfVxuICAgIHJldHVybiB7IGtpbmQ6ICdub25lJyB9O1xuICB9XG5cbiAgcHVibGljIHNldEJhbm5lcihtc2c6IHN0cmluZywgZHVyYXRpb24gPSAzLjIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXR1c0Jhbm5lciA9IG1zZztcbiAgICB0aGlzLnN0YXR1c0Jhbm5lclRpbWVyID0gZHVyYXRpb247XG4gIH1cblxuICBwdWJsaWMgc3RlcChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjEpO1xuXG4gICAgLy8gRXZlbiBvbiB0aXRsZSBzY3JlZW4sIHNwaW4gdHVyYmluZXMgZ2VudGx5IGZvciBhIGxpdmluZyBzY2VuaWMgYmFja2Ryb3BcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgZm9yIChjb25zdCB0IG9mIHRoaXMudHVyYmluZXMpIHtcbiAgICAgICAgdC5hbmdsZSA9ICh0LmFuZ2xlICsgKHQucnBtIC8gNjApICogTWF0aC5QSSAqIDIgKiBjbGFtcGVkRHQgKiAwLjQ1KSAlIChNYXRoLlBJICogMik7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdHVzQmFubmVyVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnN0YXR1c0Jhbm5lclRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0dXNCYW5uZXJUaW1lciAtIGNsYW1wZWREdCk7XG4gICAgICBpZiAodGhpcy5zdGF0dXNCYW5uZXJUaW1lciA9PT0gMCkge1xuICAgICAgICB0aGlzLnN0YXR1c0Jhbm5lciA9ICcnO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDEuIEFkdmFuY2Ugc2hpZnQgY2xvY2sgJiBkZW1hbmQgY3VydmVcbiAgICB0aGlzLnRlbGVtZXRyeS5zaGlmdEVsYXBzZWQgPSBNYXRoLm1pbihcbiAgICAgIFNISUZUX0RVUkFUSU9OX1NFQyxcbiAgICAgIHRoaXMudGVsZW1ldHJ5LnNoaWZ0RWxhcHNlZCArIGNsYW1wZWREdFxuICAgICk7XG4gICAgdGhpcy50ZWxlbWV0cnkuc2hpZnRSZW1haW5pbmcgPSBNYXRoLm1heChcbiAgICAgIDAsXG4gICAgICBTSElGVF9EVVJBVElPTl9TRUMgLSB0aGlzLnRlbGVtZXRyeS5zaGlmdEVsYXBzZWRcbiAgICApO1xuICAgIGNvbnN0IHRvdGFsTWludXRlcyA9IE1hdGguZmxvb3IoKHRoaXMudGVsZW1ldHJ5LnNoaWZ0RWxhcHNlZCAvIFNISUZUX0RVUkFUSU9OX1NFQykgKiAyNDApOyAvLyAxODowMCAtPiAyMjowMFxuICAgIGNvbnN0IGhoID0gMTggKyBNYXRoLmZsb29yKHRvdGFsTWludXRlcyAvIDYwKTtcbiAgICBjb25zdCBtbSA9IHRvdGFsTWludXRlcyAlIDYwO1xuICAgIHRoaXMudGVsZW1ldHJ5LmNsb2NrVGV4dCA9IGAke1N0cmluZyhoaCkucGFkU3RhcnQoMiwgJzAnKX06JHtTdHJpbmcobW0pLnBhZFN0YXJ0KDIsICcwJyl9YDtcbiAgICB0aGlzLnRlbGVtZXRyeS5kZW1hbmRNdyA9IHRoaXMuc2FtcGxlRGVtYW5kQ3VydmUodGhpcy50ZWxlbWV0cnkuc2hpZnRFbGFwc2VkKTtcblxuICAgIC8vIDIuIFNwYXduICYgZHJpZnQgZmxvYXRpbmcgbG9ncyBpbiByZXNlcnZvaXJcbiAgICB0aGlzLmxvZ1NwYXduVGltZXIgLT0gY2xhbXBlZER0O1xuICAgIGlmICh0aGlzLmxvZ1NwYXduVGltZXIgPD0gMCAmJiB0aGlzLmxvZ3MubGVuZ3RoIDwgNCkge1xuICAgICAgY29uc3QgbGFuZSA9IChNYXRoLnJhbmRvbSgpIDwgMC41ID8gMCA6IDEpIGFzIDAgfCAxO1xuICAgICAgdGhpcy5sb2dzLnB1c2goe1xuICAgICAgICBpZDogdGhpcy5uZXh0TG9nSWQrKyxcbiAgICAgICAgbGFuZSxcbiAgICAgICAgeDogMC4wNCxcbiAgICAgICAgeU9mZnNldDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQsXG4gICAgICAgIGJvYlBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIGphbW1lZDogZmFsc2UsXG4gICAgICAgIGNsZWFyZWQ6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgICAvLyBTcGF3biBzbGlnaHRseSBmYXN0ZXIgZHVyaW5nIHBlYWsgZXZlbmluZ1xuICAgICAgY29uc3QgcHJvZ3Jlc3MgPSB0aGlzLnRlbGVtZXRyeS5zaGlmdEVsYXBzZWQgLyBTSElGVF9EVVJBVElPTl9TRUM7XG4gICAgICB0aGlzLmxvZ1NwYXduVGltZXIgPSBNYXRoLm1heCg1LjUsIDEwLjUgLSBwcm9ncmVzcyAqIDMuOCkgKyBNYXRoLnJhbmRvbSgpICogMi41O1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgbG9nIG9mIHRoaXMubG9ncykge1xuICAgICAgbG9nLmJvYlBoYXNlICs9IGNsYW1wZWREdCAqIDIuODtcbiAgICAgIGlmICghbG9nLmphbW1lZCkge1xuICAgICAgICBsb2cueCArPSBjbGFtcGVkRHQgKiAwLjExNTtcbiAgICAgICAgaWYgKGxvZy54ID49IDAuOTYpIHtcbiAgICAgICAgICBsb2cueCA9IDAuOTY7XG4gICAgICAgICAgY29uc3QgdHVyYmluZSA9IHRoaXMudHVyYmluZXNbbG9nLmxhbmVdO1xuICAgICAgICAgIGlmICh0dXJiaW5lLmphbW1lZEJ5TG9nSWQgPT09IG51bGwpIHtcbiAgICAgICAgICAgIGxvZy5qYW1tZWQgPSB0cnVlO1xuICAgICAgICAgICAgdHVyYmluZS5qYW1tZWRCeUxvZ0lkID0gbG9nLmlkO1xuICAgICAgICAgICAgdHVyYmluZS50YXJnZXRScG0gPSAwO1xuICAgICAgICAgICAgdGhpcy5zZXRCYW5uZXIoYElOVEFLRSAke2xvZy5sYW5lID09PSAwID8gJ0EnIDogJ0InfSBKQU1NRUQhIENMSUNLIExPRyBUTyBDTEVBUmAsIDMuNSk7XG4gICAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkxvZ0phbT8uKGxvZy5sYW5lKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgLy8gUXVldWUganVzdCBiZWhpbmQgdGhlIGphbW1lZCBsb2dcbiAgICAgICAgICAgIGxvZy54ID0gMC44MjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBVcGRhdGUgdHVyYmluZSBSUE0gJiByb3RvciBhbmdsZVxuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLnR1cmJpbmVzKSB7XG4gICAgICB0LnRhcmdldFJwbSA9IHQuamFtbWVkQnlMb2dJZCAhPT0gbnVsbCA/IDAgOiAzMDA7XG4gICAgICBjb25zdCBhY2NlbFJhdGUgPSB0LmphbW1lZEJ5TG9nSWQgIT09IG51bGwgPyAxNTAgOiAxOTU7XG4gICAgICBpZiAodC5ycG0gPCB0LnRhcmdldFJwbSkge1xuICAgICAgICB0LnJwbSA9IE1hdGgubWluKHQudGFyZ2V0UnBtLCB0LnJwbSArIGFjY2VsUmF0ZSAqIGNsYW1wZWREdCk7XG4gICAgICB9IGVsc2UgaWYgKHQucnBtID4gdC50YXJnZXRScG0pIHtcbiAgICAgICAgdC5ycG0gPSBNYXRoLm1heCh0LnRhcmdldFJwbSwgdC5ycG0gLSBhY2NlbFJhdGUgKiBjbGFtcGVkRHQpO1xuICAgICAgfVxuICAgICAgdC5hbmdsZSA9ICh0LmFuZ2xlICsgKHQucnBtIC8gNjApICogTWF0aC5QSSAqIDIgKiBjbGFtcGVkRHQgKiAwLjU1KSAlIChNYXRoLlBJICogMik7XG4gICAgfVxuXG4gICAgLy8gNC4gUmVjb21wdXRlIEZhcmFkYXkncyBMYXcsIFRyYW5zZm9ybWVyIHJhdGlvcywgSVx1MDBCMlIgbG9zc2VzLCBhbmQgYnJlYWtlciB0cmlwc1xuICAgIHRoaXMucmVjb21wdXRlRWxlY3RyaWNhbChjbGFtcGVkRHQpO1xuXG4gICAgLy8gT2NjYXNpb25hbCB2YWxsZXkgc3Rvcm0gc3VyZ2UgZXZlbnQgZHVyaW5nIHBlYWsgaG91cnMgKGlmIG5vIGJyZWFrZXJzIHRyaXBwZWQpXG4gICAgdGhpcy5zdXJnZUV2ZW50VGltZXIgLT0gY2xhbXBlZER0O1xuICAgIGlmIChcbiAgICAgIHRoaXMuc3VyZ2VFdmVudFRpbWVyIDw9IDAgJiZcbiAgICAgIHRoaXMudGVsZW1ldHJ5LnNoaWZ0RWxhcHNlZCA+IDI1ICYmXG4gICAgICB0aGlzLnRlbGVtZXRyeS5zaGlmdEVsYXBzZWQgPCAxMDVcbiAgICApIHtcbiAgICAgIHRoaXMuc3VyZ2VFdmVudFRpbWVyID0gMzQgKyBNYXRoLnJhbmRvbSgpICogMTQ7XG4gICAgICBpZiAoIXRoaXMuYnJlYWtlcnMuZ2VuLnRyaXBwZWQgJiYgIXRoaXMuYnJlYWtlcnMubGluZS50cmlwcGVkKSB7XG4gICAgICAgIC8vIFRyaXAgR0VOIGJyZWFrZXIgaWYgYm90aCBtYWduZXRzIGFyZSBtYXhlZCwgZWxzZSB3YXJuL3RyaXAgbGluZVxuICAgICAgICBjb25zdCB0YXJnZXRJZDogQnJlYWtlcklkID1cbiAgICAgICAgICB0aGlzLnR1cmJpbmVzWzBdLm1hZ25ldExldmVsID09PSAyICYmIHRoaXMudHVyYmluZXNbMV0ubWFnbmV0TGV2ZWwgPT09IDIgPyAnZ2VuJyA6ICdsaW5lJztcbiAgICAgICAgdGhpcy50cmlwQnJlYWtlcih0YXJnZXRJZCwgJ0dSSUQgU1VSR0UnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBVcGRhdGUgR3JpZCBTdGFiaWxpdHkgJiBTY29yZVxuICAgIGNvbnN0IGRlZmljaXQgPSB0aGlzLnRlbGVtZXRyeS5kZW1hbmRNdyAtIHRoaXMudGVsZW1ldHJ5LmRlbGl2ZXJlZE13O1xuICAgIHRoaXMudGVsZW1ldHJ5LmlzRGVmaWNpdCA9IGRlZmljaXQgPiAxLjU7XG5cbiAgICBpZiAodGhpcy50ZWxlbWV0cnkuaXNEZWZpY2l0KSB7XG4gICAgICAvLyBEcmFpbnMgZmFzdGVyIHdoZW4gZGVmaWNpdCBpcyBodWdlLCBmb3JnaXZpbmcgb24gdGlueSBkZWZpY2l0c1xuICAgICAgY29uc3QgZHJhaW5SYXRlID0gNC41ICsgTWF0aC5taW4oMTMuNSwgKGRlZmljaXQgLyBNYXRoLm1heCg0MCwgdGhpcy50ZWxlbWV0cnkuZGVtYW5kTXcpKSAqIDE1LjApO1xuICAgICAgdGhpcy50ZWxlbWV0cnkuc3RhYmlsaXR5ID0gTWF0aC5tYXgoMCwgdGhpcy50ZWxlbWV0cnkuc3RhYmlsaXR5IC0gZHJhaW5SYXRlICogY2xhbXBlZER0KTtcbiAgICAgIGlmICh0aGlzLnRlbGVtZXRyeS5zdGFiaWxpdHkgPCAzOCkge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkJsYWNrb3V0V2FybmluZz8uKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnRlbGVtZXRyeS50b3duVm9sdGFnZVN0YXR1cyA9PT0gJ29rJykge1xuICAgICAgdGhpcy50ZWxlbWV0cnkuc3RhYmlsaXR5ID0gTWF0aC5taW4oMTAwLCB0aGlzLnRlbGVtZXRyeS5zdGFiaWxpdHkgKyA0LjggKiBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIFRyYWNrIHNjb3JlICYgZWZmaWNpZW5jeVxuICAgIGlmICh0aGlzLnRlbGVtZXRyeS5kZWxpdmVyZWRNdyA+IDApIHtcbiAgICAgIGNvbnN0IGVmZmljaWVuY3lCb251cyA9IHRoaXMudGVsZW1ldHJ5LmVmZmljaWVuY3lQY3QgLyAxMDA7XG4gICAgICB0aGlzLnRlbGVtZXRyeS5zY29yZSArPSB0aGlzLnRlbGVtZXRyeS5kZWxpdmVyZWRNdyAqIGVmZmljaWVuY3lCb251cyAqIGNsYW1wZWREdCAqIDAuNDU7XG4gICAgICB0aGlzLmVmZmljaWVuY3lBY2N1bSArPSB0aGlzLnRlbGVtZXRyeS5lZmZpY2llbmN5UGN0ICogY2xhbXBlZER0O1xuICAgICAgdGhpcy5lZmZpY2llbmN5U2FtcGxlcyArPSBjbGFtcGVkRHQ7XG4gICAgICB0aGlzLnRlbGVtZXRyeS5hdmdFZmZpY2llbmN5UGN0ID0gTWF0aC5yb3VuZChcbiAgICAgICAgdGhpcy5lZmZpY2llbmN5QWNjdW0gLyBNYXRoLm1heCgwLjAxLCB0aGlzLmVmZmljaWVuY3lTYW1wbGVzKVxuICAgICAgKTtcbiAgICAgIGlmICh0aGlzLnRlbGVtZXRyeS5kZWxpdmVyZWRNdyA+IHRoaXMudGVsZW1ldHJ5LnBlYWtEZWxpdmVyZWRNdykge1xuICAgICAgICB0aGlzLnRlbGVtZXRyeS5wZWFrRGVsaXZlcmVkTXcgPSBNYXRoLnJvdW5kKHRoaXMudGVsZW1ldHJ5LmRlbGl2ZXJlZE13KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBDaGVjayBXaW4gLyBMb3NzIGNvbmRpdGlvbnNcbiAgICBpZiAodGhpcy50ZWxlbWV0cnkuc3RhYmlsaXR5IDw9IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc2V0QmFubmVyKCdUT1RBTCBHUklEIEJMQUNLT1VUIScsIDYpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TaGlmdEVuZD8uKGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMudGVsZW1ldHJ5LnNoaWZ0UmVtYWluaW5nIDw9IDApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy50ZWxlbWV0cnkuc2NvcmUgKz0gTWF0aC5yb3VuZCh0aGlzLnRlbGVtZXRyeS5zdGFiaWxpdHkgKiA1KTtcbiAgICAgIHRoaXMuc2V0QmFubmVyKCdTSElGVCBDT01QTEVURSBcdTIwMTQgVkFMTEVZIEVMRUNUUklGSUVEIScsIDYpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TaGlmdEVuZD8uKHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpcEJyZWFrZXIoaWQ6IEJyZWFrZXJJZCwgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBiID0gdGhpcy5icmVha2Vyc1tpZF07XG4gICAgaWYgKGIudHJpcHBlZCkgcmV0dXJuO1xuICAgIGIudHJpcHBlZCA9IHRydWU7XG4gICAgYi5yZWFzb24gPSByZWFzb247XG4gICAgYi53YXJuaW5nUHJvZ3Jlc3MgPSAwO1xuICAgIHRoaXMuc2V0QmFubmVyKGAke2IubGFiZWx9IEJSRUFLRVIgVFJJUFBFRCAoJHtyZWFzb259KSBcdTIwMTQgQ0xJQ0sgVE8gUkVTRVQhYCwgNC4wKTtcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkJyZWFrZXJUcmlwPy4oYik7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZUVsZWN0cmljYWwoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEZhcmFkYXkncyBMYXc6IFx1MDNCNSA9IC1OIFx1MDM5NFx1MDNBNi9cdTAzOTR0XG4gICAgbGV0IHRvdGFsR2VuTXcgPSAwO1xuICAgIGxldCBhY3RpdmVWb2x0YWdlU3VtID0gMDtcbiAgICBsZXQgYWN0aXZlVW5pdHMgPSAwO1xuXG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMudHVyYmluZXMpIHtcbiAgICAgIHQubWFnbmV0aWNGaWVsZFQgPSBNQUdORVRfVEVTTEFbdC5tYWduZXRMZXZlbF07XG4gICAgICBjb25zdCBycG1Ob3JtID0gdC5ycG0gLyAzMDA7XG4gICAgICB0LmZsdXhSYXRlV2JTID0gTnVtYmVyKCh0Lm1hZ25ldGljRmllbGRUICogcnBtTm9ybSAqIDEyLjApLnRvRml4ZWQoMSkpO1xuICAgICAgdC5pbmR1Y2VkS3YgPSBOdW1iZXIoKHQuZmx1eFJhdGVXYlMgKiAxLjApLnRvRml4ZWQoMSkpOyAvLyBOID0gMTAwMCB0dXJucyAtPiBrVlxuICAgICAgdC5wb3dlck13ID0gTnVtYmVyKCh0Lm1hZ25ldGljRmllbGRUICogcnBtTm9ybSAqIDU4LjApLnRvRml4ZWQoMSkpO1xuICAgICAgdG90YWxHZW5NdyArPSB0LnBvd2VyTXc7XG4gICAgICBpZiAodC5pbmR1Y2VkS3YgPiAwLjIpIHtcbiAgICAgICAgYWN0aXZlVm9sdGFnZVN1bSArPSB0LmluZHVjZWRLdjtcbiAgICAgICAgYWN0aXZlVW5pdHMgKz0gMTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBnZW5Wb2x0YWdlS3YgPSBhY3RpdmVVbml0cyA+IDAgPyBhY3RpdmVWb2x0YWdlU3VtIC8gYWN0aXZlVW5pdHMgOiAwO1xuICAgIGNvbnN0IHN0ZXBVcFJhdGlvID0gU1RFUF9VUF9SQVRJT1NbdGhpcy5zdGVwVXBJbmRleF07XG4gICAgY29uc3Qgc3RlcERvd25EZW5vbSA9IFNURVBfRE9XTl9ERU5PTVNbdGhpcy5zdGVwRG93bkluZGV4XTtcblxuICAgIGNvbnN0IGxpbmVWb2x0YWdlS3YgPSBnZW5Wb2x0YWdlS3YgKiBzdGVwVXBSYXRpbztcbiAgICBjb25zdCB0b3duVm9sdGFnZUt2ID0gbGluZVZvbHRhZ2VLdiAvIHN0ZXBEb3duRGVub207XG5cbiAgICBsZXQgdG93blZvbHRhZ2VTdGF0dXM6ICdvaycgfCAnbG93JyB8ICdoaWdoJyA9ICdvayc7XG4gICAgaWYgKGdlblZvbHRhZ2VLdiA+IDAuNSkge1xuICAgICAgaWYgKHRvd25Wb2x0YWdlS3YgPiAxNi44KSB0b3duVm9sdGFnZVN0YXR1cyA9ICdoaWdoJztcbiAgICAgIGVsc2UgaWYgKHRvd25Wb2x0YWdlS3YgPCA3LjIpIHRvd25Wb2x0YWdlU3RhdHVzID0gJ2xvdyc7XG4gICAgfVxuXG4gICAgLy8gSVx1MDBCMlIgTGluZSBMb3NzIHBoeXNpY3NcbiAgICBsZXQgbGluZUN1cnJlbnRBID0gMDtcbiAgICBsZXQgbGluZUxvc3NNdyA9IDA7XG4gICAgaWYgKHRvdGFsR2VuTXcgPiAwLjEgJiYgbGluZVZvbHRhZ2VLdiA+IDAuNSkge1xuICAgICAgbGluZUN1cnJlbnRBID0gKHRvdGFsR2VuTXcgKiAxMDAwKSAvIGxpbmVWb2x0YWdlS3Y7XG4gICAgICBsaW5lTG9zc013ID0gTWF0aC5taW4oXG4gICAgICAgIHRvdGFsR2VuTXcgKiAwLjkyLFxuICAgICAgICAobGluZUN1cnJlbnRBICogbGluZUN1cnJlbnRBICogTElORV9SRVNJU1RBTkNFX09ITSkgLyAxXzAwMF8wMDBcbiAgICAgICk7XG4gICAgfVxuXG4gICAgY29uc3QgYW55QnJlYWtlclRyaXBwZWQgPVxuICAgICAgdGhpcy5icmVha2Vycy5nZW4udHJpcHBlZCB8fCB0aGlzLmJyZWFrZXJzLmxpbmUudHJpcHBlZCB8fCB0aGlzLmJyZWFrZXJzLnRvd24udHJpcHBlZDtcblxuICAgIGNvbnN0IGRlbGl2ZXJlZE13ID0gYW55QnJlYWtlclRyaXBwZWQgPyAwIDogTWF0aC5tYXgoMCwgdG90YWxHZW5NdyAtIGxpbmVMb3NzTXcpO1xuICAgIGNvbnN0IGVmZmljaWVuY3lQY3QgPVxuICAgICAgdG90YWxHZW5NdyA+IDAuNSAmJiAhYW55QnJlYWtlclRyaXBwZWRcbiAgICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGgucm91bmQoKGRlbGl2ZXJlZE13IC8gdG90YWxHZW5NdykgKiAxMDApKSlcbiAgICAgICAgOiAwO1xuXG4gICAgLy8gQnJlYWtlciBvdmVybG9hZCAvIG92ZXItdm9sdGFnZSBjaGVja3MgZHVyaW5nIGFjdGl2ZSBwbGF5XG4gICAgaWYgKGR0ID4gMCAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAvLyAxLiBMSU5FIGJyZWFrZXI6IHRyaXBzIG9uIGluc3VsYXRpb24gb3Zlci12b2x0YWdlICg+IDQzMCBrVikgb3IgZXh0cmVtZSBJXHUwMEIyUiBoZWF0ICg+IDQ2IE1XKVxuICAgICAgaWYgKCF0aGlzLmJyZWFrZXJzLmxpbmUudHJpcHBlZCkge1xuICAgICAgICBpZiAobGluZVZvbHRhZ2VLdiA+IDQzMCkge1xuICAgICAgICAgIHRoaXMuYnJlYWtlcnMubGluZS53YXJuaW5nUHJvZ3Jlc3MgKz0gZHQgLyAyLjI7XG4gICAgICAgICAgaWYgKHRoaXMuYnJlYWtlcnMubGluZS53YXJuaW5nUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgICAgdGhpcy50cmlwQnJlYWtlcignbGluZScsICdPVkVSLVZPTFRBR0UnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSBpZiAobGluZUxvc3NNdyA+IDQ2ICYmICF0aGlzLmJyZWFrZXJzLmdlbi50cmlwcGVkKSB7XG4gICAgICAgICAgdGhpcy5icmVha2Vycy5saW5lLndhcm5pbmdQcm9ncmVzcyArPSBkdCAvIDQuODtcbiAgICAgICAgICBpZiAodGhpcy5icmVha2Vycy5saW5lLndhcm5pbmdQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgICB0aGlzLnRyaXBCcmVha2VyKCdsaW5lJywgJ0lcdTAwQjJSIFRIRVJNQUwnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5icmVha2Vycy5saW5lLndhcm5pbmdQcm9ncmVzcyA9IE1hdGgubWF4KFxuICAgICAgICAgICAgMCxcbiAgICAgICAgICAgIHRoaXMuYnJlYWtlcnMubGluZS53YXJuaW5nUHJvZ3Jlc3MgLSBkdCAqIDAuN1xuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gMi4gVE9XTiBicmVha2VyOiB0cmlwcyBvbiBvdmVyLXZvbHRhZ2UgKD4gMTcuNSBrVikgb3Igc2V2ZXJlIHVuZGVyLXZvbHRhZ2UgKDwgNS4yIGtWKVxuICAgICAgaWYgKCF0aGlzLmJyZWFrZXJzLnRvd24udHJpcHBlZCAmJiAhdGhpcy5icmVha2Vycy5nZW4udHJpcHBlZCAmJiAhdGhpcy5icmVha2Vycy5saW5lLnRyaXBwZWQpIHtcbiAgICAgICAgaWYgKGdlblZvbHRhZ2VLdiA+IDEgJiYgdG93blZvbHRhZ2VLdiA+IDE3LjUpIHtcbiAgICAgICAgICB0aGlzLmJyZWFrZXJzLnRvd24ud2FybmluZ1Byb2dyZXNzICs9IGR0IC8gMi40O1xuICAgICAgICAgIGlmICh0aGlzLmJyZWFrZXJzLnRvd24ud2FybmluZ1Byb2dyZXNzID49IDEpIHtcbiAgICAgICAgICAgIHRoaXMudHJpcEJyZWFrZXIoJ3Rvd24nLCAnSElHSCBWT0xUUycpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChnZW5Wb2x0YWdlS3YgPiAxICYmIHRvd25Wb2x0YWdlS3YgPCA1LjIgJiYgdG90YWxHZW5NdyA+IDMwKSB7XG4gICAgICAgICAgdGhpcy5icmVha2Vycy50b3duLndhcm5pbmdQcm9ncmVzcyArPSBkdCAvIDQuNTtcbiAgICAgICAgICBpZiAodGhpcy5icmVha2Vycy50b3duLndhcm5pbmdQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgICAgICB0aGlzLnRyaXBCcmVha2VyKCd0b3duJywgJ0xPVyBWT0xUUycpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmJyZWFrZXJzLnRvd24ud2FybmluZ1Byb2dyZXNzID0gTWF0aC5tYXgoXG4gICAgICAgICAgICAwLFxuICAgICAgICAgICAgdGhpcy5icmVha2Vycy50b3duLndhcm5pbmdQcm9ncmVzcyAtIGR0ICogMC43NVxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gMy4gR0VOIGJyZWFrZXI6IGNvb2xzIGRvd24gd2hlbiBub3QgdHJpcHBlZFxuICAgICAgaWYgKCF0aGlzLmJyZWFrZXJzLmdlbi50cmlwcGVkKSB7XG4gICAgICAgIHRoaXMuYnJlYWtlcnMuZ2VuLndhcm5pbmdQcm9ncmVzcyA9IE1hdGgubWF4KFxuICAgICAgICAgIDAsXG4gICAgICAgICAgdGhpcy5icmVha2Vycy5nZW4ud2FybmluZ1Byb2dyZXNzIC0gZHQgKiAwLjVcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnRlbGVtZXRyeS5nZW5lcmF0ZWRNdyA9IHRvdGFsR2VuTXc7XG4gICAgdGhpcy50ZWxlbWV0cnkubGluZUxvc3NNdyA9IGFueUJyZWFrZXJUcmlwcGVkID8gMCA6IGxpbmVMb3NzTXc7XG4gICAgdGhpcy50ZWxlbWV0cnkuZGVsaXZlcmVkTXcgPSBkZWxpdmVyZWRNdztcbiAgICB0aGlzLnRlbGVtZXRyeS5lZmZpY2llbmN5UGN0ID0gZWZmaWNpZW5jeVBjdDtcbiAgICB0aGlzLnRlbGVtZXRyeS5nZW5Wb2x0YWdlS3YgPSBnZW5Wb2x0YWdlS3Y7XG4gICAgdGhpcy50ZWxlbWV0cnkubGluZVZvbHRhZ2VLdiA9IGxpbmVWb2x0YWdlS3Y7XG4gICAgdGhpcy50ZWxlbWV0cnkubGluZUN1cnJlbnRBID0gYW55QnJlYWtlclRyaXBwZWQgPyAwIDogbGluZUN1cnJlbnRBO1xuICAgIHRoaXMudGVsZW1ldHJ5LnRvd25Wb2x0YWdlS3YgPSBhbnlCcmVha2VyVHJpcHBlZCA/IDAgOiB0b3duVm9sdGFnZUt2O1xuICAgIHRoaXMudGVsZW1ldHJ5LnRvd25Wb2x0YWdlU3RhdHVzID0gdG93blZvbHRhZ2VTdGF0dXM7XG4gICAgdGhpcy50ZWxlbWV0cnkuc3RlcFVwUmF0aW8gPSBzdGVwVXBSYXRpbztcbiAgICB0aGlzLnRlbGVtZXRyeS5zdGVwRG93bkRlbm9tID0gc3RlcERvd25EZW5vbTtcbiAgICB0aGlzLnRlbGVtZXRyeS5oZWF0UmF0aW8gPSBhbnlCcmVha2VyVHJpcHBlZFxuICAgICAgPyAwXG4gICAgICA6IE1hdGgubWF4KDAsIE1hdGgubWluKDEsIGxpbmVMb3NzTXcgLyA0Mi4wKSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVkUHJvZ3Jlc3MgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnbW91bnRhaW5fc3VyZ2VfZ3JpZF9wcm9ncmVzc192MSc7XG5jb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmNvbnN0IERFRkFVTFRfUFJPR1JFU1M6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdEVmZmljaWVuY3k6IDAsXG4gIHNoaWZ0c0NvbXBsZXRlZDogMCxcbn07XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbEdldChrZXk6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeVN0b3JlLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gc2FmZUxvY2FsU2V0KGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogdm9pZCB7XG4gIG1lbW9yeVN0b3JlLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgd2l0aG91dCBsb2NhbFN0b3JhZ2UgYWNjZXNzOyBtZW1vcnlTdG9yZSBob2xkcyBzZXNzaW9uIHN0YXRlLlxuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHBmU3RvcmFnZT8uZ2V0KSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBwZlN0b3JhZ2UuZ2V0KFNUT1JBR0VfS0VZKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgY29uc3Qgb2JqID0gcmF3IGFzIFBhcnRpYWw8U2F2ZWRQcm9ncmVzcz47XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIob2JqLmJlc3RTY29yZSkgfHwgMCxcbiAgICAgICAgICBiZXN0RWZmaWNpZW5jeTogTnVtYmVyKG9iai5iZXN0RWZmaWNpZW5jeSkgfHwgMCxcbiAgICAgICAgICBzaGlmdHNDb21wbGV0ZWQ6IE51bWJlcihvYmouc2hpZnRzQ29tcGxldGVkKSB8fCAwLFxuICAgICAgICB9O1xuICAgICAgfVxuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsIGZhbGxiYWNrXG4gIH1cblxuICBjb25zdCByYXdMb2NhbCA9IHNhZmVMb2NhbEdldChTVE9SQUdFX0tFWSk7XG4gIGlmIChyYXdMb2NhbCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBvYmogPSBKU09OLnBhcnNlKHJhd0xvY2FsKSBhcyBQYXJ0aWFsPFNhdmVkUHJvZ3Jlc3M+O1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIob2JqLmJlc3RTY29yZSkgfHwgMCxcbiAgICAgICAgYmVzdEVmZmljaWVuY3k6IE51bWJlcihvYmouYmVzdEVmZmljaWVuY3kpIHx8IDAsXG4gICAgICAgIHNoaWZ0c0NvbXBsZXRlZDogTnVtYmVyKG9iai5zaGlmdHNDb21wbGV0ZWQpIHx8IDAsXG4gICAgICB9O1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9QUk9HUkVTUyB9O1xuICAgIH1cbiAgfVxuICByZXR1cm4geyAuLi5ERUZBVUxUX1BST0dSRVNTIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUHJvZ3Jlc3MocHJvZ3Jlc3M6IFNhdmVkUHJvZ3Jlc3MpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHByb2dyZXNzKTtcbiAgc2FmZUxvY2FsU2V0KFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGZTdG9yYWdlPy5zZXQpIHtcbiAgICAgIGF3YWl0IHBmU3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIHByb2dyZXNzKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBwbGF0Zm9ybSBzdG9yYWdlIGZhaWx1cmVzIGdyYWNlZnVsbHlcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhhcHRpY1RhcChtcyA9IDEyKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/Lihtcyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIE5vdCBzdXBwb3J0ZWQgb24gaU9TIC8gZGVza3RvcFxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBVUEsT0FBQyxXQUFXO0FBRVY7QUFTQSxZQUFJQSxnQkFBZSxXQUFXO0FBQzVCLGVBQUssS0FBSztBQUFBLFFBQ1o7QUFDQSxRQUFBQSxjQUFhLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLFVBS3ZCLE1BQU0sV0FBVztBQUNmLGdCQUFJLE9BQU8sUUFBUUM7QUFHbkIsaUJBQUssV0FBVztBQUdoQixpQkFBSyxrQkFBa0IsQ0FBQztBQUN4QixpQkFBSyxnQkFBZ0I7QUFHckIsaUJBQUssVUFBVSxDQUFDO0FBQ2hCLGlCQUFLLFNBQVMsQ0FBQztBQUNmLGlCQUFLLFNBQVM7QUFDZCxpQkFBSyxVQUFVO0FBQ2YsaUJBQUssZ0JBQWdCO0FBQ3JCLGlCQUFLLGFBQWMsT0FBTyxXQUFXLGVBQWUsT0FBTyxZQUFhLE9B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LEdBQUc7QUFDZixlQUFLLFVBQVUsT0FBTyxHQUFHLENBQUM7QUFDMUI7QUFBQSxRQUNGO0FBQ0EsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxVQUFFLE1BQU0sTUFBTTtBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsUUFBRSxNQUFNO0FBQ1IsaUJBQVcsS0FBSyxLQUFLLFdBQVc7QUFDOUIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEVBQUUsT0FBTyxFQUFFLE9BQU87QUFDNUMsVUFBRSxVQUFVLEVBQUUsT0FBTyxLQUFLO0FBQzFCLFVBQUUsV0FBVyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsU0FBUyxLQUFLO0FBQUEsTUFDekM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FGMXVEQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU87QUFBQSxJQUNkLFFBQVEsT0FBTztBQUFBLElBQ2YsaUJBQWlCO0FBQUEsSUFDakIsUUFBUTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQSxPQUFPO0FBQUEsTUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDekIsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFNBQVM7QUFBQSxFQUM5QjtBQUVBLE1BQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR25DLE9BQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixVQUFNLFNBQVMsS0FBSztBQUNwQixRQUFJLFFBQVE7QUFDVixhQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFVBQUUsZUFBZTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRixDQUFDOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiayIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
