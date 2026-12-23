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

  // ../tmp/pf-build-phaser-shim-bkeQH6/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-bkeQH6/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/MainScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    pumpHum = null;
    sfx = {};
    unlocked = false;
    muted = false;
    pumpId = null;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(initialMuted);
    }
    init() {
      if (this.bgm) return;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_frostline.mp3"],
        loop: true,
        volume: 0.32,
        preload: true
      });
      this.pumpHum = new import_howler.Howl({
        src: ["assets/audio/pump_hum.wav"],
        loop: true,
        volume: 0.08,
        preload: true
      });
      const sfxFiles = {
        sonar: { path: "assets/audio/sonar_ping.wav", volume: 0.55 },
        repair: { path: "assets/audio/clamp_repair.wav", volume: 0.65 },
        tremor: { path: "assets/audio/tremor_rumble.wav", volume: 0.65 },
        alert: { path: "assets/audio/alert_chime.wav", volume: 0.45 },
        valve: { path: "assets/audio/valve_click.wav", volume: 0.5 },
        overclock: { path: "assets/audio/overclock_on.wav", volume: 0.55 }
      };
      for (const [key, cfg] of Object.entries(sfxFiles)) {
        this.sfx[key] = new import_howler.Howl({
          src: [cfg.path],
          volume: cfg.volume,
          preload: true
        });
      }
    }
    unlockAndStart() {
      this.init();
      if (this.unlocked) return;
      this.unlocked = true;
      try {
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          import_howler.Howler.ctx.resume().catch(() => {
          });
        }
      } catch {
      }
      if (this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
      if (this.pumpHum && !this.pumpHum.playing()) {
        this.pumpId = this.pumpHum.play();
      }
    }
    updatePumpHum(active, pumpFlow, overclock) {
      if (!this.unlocked || !this.pumpHum || this.pumpId === null) return;
      if (!active) {
        this.pumpHum.volume(0.03, this.pumpId);
        this.pumpHum.rate(0.85, this.pumpId);
        return;
      }
      const targetVol = overclock ? 0.16 : 0.06 + pumpFlow * 0.06;
      const targetRate = overclock ? 1.42 : 0.78 + pumpFlow * 0.38;
      this.pumpHum.volume(targetVol, this.pumpId);
      this.pumpHum.rate(targetRate, this.pumpId);
    }
    play(name) {
      if (!this.unlocked || this.muted) return;
      const sound = this.sfx[name];
      if (sound) {
        sound.play();
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(mute) {
      this.muted = mute;
      import_howler.Howler.mute(mute);
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "frostline_thermal_grid_save_v1";
  async function loadSavedData() {
    const defaults = { bestScore: 0, muted: false };
    try {
      if (window.pillowfort?.storage?.get) {
        const res = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY, defaults),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (!res || typeof res !== "object") return defaults;
        return {
          bestScore: typeof res.bestScore === "number" && Number.isFinite(res.bestScore) ? res.bestScore : 0,
          muted: Boolean(res.muted)
        };
      }
      let raw = null;
      try {
        raw = window.localStorage.getItem(STORAGE_KEY);
      } catch {
        raw = memoryFallback.get(STORAGE_KEY) ?? null;
      }
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        bestScore: typeof parsed.bestScore === "number" && Number.isFinite(parsed.bestScore) ? parsed.bestScore : 0,
        muted: Boolean(parsed.muted)
      };
    } catch {
      return defaults;
    }
  }
  function saveData(data) {
    try {
      if (window.pillowfort?.storage?.set) {
        window.pillowfort.storage.set(STORAGE_KEY, data).catch(() => {
        });
        return;
      }
      const raw = JSON.stringify(data);
      try {
        window.localStorage.setItem(STORAGE_KEY, raw);
      } catch {
        memoryFallback.set(STORAGE_KEY, raw);
      }
    } catch {
    }
  }

  // src/simulation.ts
  var GRID_COLS = 12;
  var GRID_ROWS = 5;
  var DAY_DURATION_SEC = 36;
  var MAX_DAYS = 5;
  var VALVE_WEIGHTS = {
    eco: 0.55,
    normal: 1,
    boost: 1.55
  };
  var VALVE_ORDER = ["eco", "normal", "boost"];
  var DAY_SCHEDULE = [
    { baseTempC: -6, snapTempC: -13, label: "CALM SNOW", snapLabel: "FROST GUST", windBonusKW: 0 },
    { baseTempC: -11, snapTempC: -20, label: "BRISK WIND", snapLabel: "COLD SNAP", windBonusKW: 1.5 },
    { baseTempC: -15, snapTempC: -25, label: "SNOW SQUALL", snapLabel: "BLIZZARD", windBonusKW: 2.8 },
    { baseTempC: -19, snapTempC: -30, label: "ARCTIC FRONT", snapLabel: "POLAR VORTEX", windBonusKW: 3.5 },
    { baseTempC: -22, snapTempC: -34, label: "DEEP WINTER", snapLabel: "DEEP FREEZE", windBonusKW: 4 }
  ];
  var ThermalSimulation = class {
    screen = "title";
    day = 1;
    dayProgress = 0;
    elapsed = 0;
    ambientTempC = -6;
    weatherLabel = "CALM SNOW";
    coldSnapActive = false;
    pumpFlow = 0.78;
    // 0.45 .. 1.0
    overclock = false;
    pressure = 1;
    // 0.25 .. 1.0
    cop = 4.3;
    regime = "latent";
    gridLoadKW = 13.5;
    renewableCapKW = 20.5;
    gridStress = 0;
    // 0 .. 1 (1 = brownout fail)
    wear = 0;
    // 0 .. 100
    score = 0;
    leaksRepaired = 0;
    failReason = "";
    avgCopAccum = 4.2;
    copSamples = 0;
    cottages = [];
    joints = [];
    rockGrid = [];
    robot;
    tremorTimer = 11.5;
    alertCooldown = 0;
    coldSnapNotifiedDay = 0;
    rngState = 1337;
    constructor() {
      this.reset("title");
    }
    nextRand() {
      this.rngState = this.rngState * 1664525 + 1013904223 >>> 0;
      return this.rngState / 4294967296;
    }
    reset(screen = "playing") {
      this.screen = screen;
      this.day = 1;
      this.dayProgress = 0;
      this.elapsed = 0;
      this.ambientTempC = -6;
      this.weatherLabel = "CALM SNOW";
      this.coldSnapActive = false;
      this.pumpFlow = 0.78;
      this.overclock = false;
      this.pressure = 1;
      this.cop = 4.35;
      this.regime = "latent";
      this.gridLoadKW = 13.2;
      this.renewableCapKW = 20.5;
      this.gridStress = 0;
      this.wear = 0;
      this.score = 0;
      this.leaksRepaired = 0;
      this.failReason = "";
      this.avgCopAccum = 4.3;
      this.copSamples = 1;
      this.tremorTimer = 11.5;
      this.alertCooldown = 0;
      this.coldSnapNotifiedDay = 0;
      this.rngState = 1337;
      this.cottages = [
        { id: 0, name: "Birch", normX: 0.2, tempC: 20.8, targetC: 20, valve: "normal", heatInKW: 14, freezeTimer: 0 },
        { id: 1, name: "Pine", normX: 0.39, tempC: 21.1, targetC: 20, valve: "normal", heatInKW: 14, freezeTimer: 0 },
        { id: 2, name: "Fjord", normX: 0.61, tempC: 20.6, targetC: 20, valve: "normal", heatInKW: 14, freezeTimer: 0 },
        { id: 3, name: "Aurora", normX: 0.8, tempC: 20.4, targetC: 20, valve: "normal", heatInKW: 14, freezeTimer: 0 }
      ];
      this.joints = [
        { id: 0, label: "Birch Riser", col: 2, row: 0.55, branchCottage: 0, leaking: false, repairProgress: 0 },
        { id: 1, label: "Pine Riser", col: 4, row: 0.55, branchCottage: 1, leaking: false, repairProgress: 0 },
        { id: 2, label: "Fjord Riser", col: 7, row: 0.55, branchCottage: 2, leaking: false, repairProgress: 0 },
        { id: 3, label: "Aurora Riser", col: 9, row: 0.55, branchCottage: 3, leaking: false, repairProgress: 0 },
        { id: 4, label: "West Evap", col: 3, row: 3, branchCottage: -1, leaking: false, repairProgress: 0 },
        { id: 5, label: "East Evap", col: 8, row: 3, branchCottage: -1, leaking: false, repairProgress: 0 }
      ];
      this.buildRockGrid();
      this.robot = {
        col: 4.35,
        row: 2,
        targetCol: null,
        targetRow: null,
        facing: 1,
        clampingJointId: null,
        sonarCooldown: 0,
        sonarRevealTimer: 0,
        sonarWaveRadius: 0,
        sonarPath: []
      };
    }
    buildRockGrid() {
      this.rockGrid = [];
      for (let r = 0; r < GRID_ROWS; r++) {
        const row = [];
        for (let c = 0; c < GRID_COLS; c++) {
          row.push("soft");
        }
        this.rockGrid.push(row);
      }
      for (let c = 2; c <= 9; c++) {
        this.rockGrid[0][c] = "pipe";
        this.rockGrid[3][c] = "pipe";
        this.rockGrid[4][c] = "pipe";
      }
      for (const c of [2, 4, 5, 6, 7, 9]) {
        this.rockGrid[1][c] = "pipe";
      }
      for (const c of [3, 5, 6, 8]) {
        this.rockGrid[2][c] = "pipe";
      }
      const graniteCells = [
        [1, 0],
        [1, 1],
        [2, 1],
        [2, 2],
        [1, 3],
        [2, 4],
        [2, 7],
        [1, 8],
        [2, 9],
        [2, 10],
        [1, 10],
        [1, 11],
        [3, 1],
        [3, 10],
        [4, 1]
      ];
      for (const [r, c] of graniteCells) {
        if (r >= 0 && r < GRID_ROWS && c >= 0 && c < GRID_COLS) {
          this.rockGrid[r][c] = "granite";
        }
      }
    }
    cycleValve(cottageId) {
      const cottage = this.cottages[cottageId];
      if (!cottage) return "normal";
      const idx = VALVE_ORDER.indexOf(cottage.valve);
      cottage.valve = VALVE_ORDER[(idx + 1) % VALVE_ORDER.length];
      return cottage.valve;
    }
    adjustPumpFlow(delta) {
      this.pumpFlow = Math.max(0.45, Math.min(1, Math.round((this.pumpFlow + delta) * 100) / 100));
      return this.pumpFlow;
    }
    toggleOverclock() {
      this.overclock = !this.overclock;
      return this.overclock;
    }
    setRobotTarget(col, row) {
      this.robot.targetCol = Math.max(0.4, Math.min(GRID_COLS - 0.4, col));
      this.robot.targetRow = Math.max(0.3, Math.min(GRID_ROWS - 0.3, row));
    }
    triggerSonar() {
      if (this.robot.sonarCooldown > 0) return false;
      this.robot.sonarCooldown = 3.2;
      this.robot.sonarRevealTimer = 14;
      this.robot.sonarWaveRadius = 0.25;
      this.recomputeSonarPath();
      return true;
    }
    recomputeSonarPath() {
      const startCol = Math.max(0, Math.min(GRID_COLS - 1, Math.round(this.robot.col)));
      const startRow = Math.max(0, Math.min(GRID_ROWS - 1, Math.round(this.robot.row)));
      const leaking = this.joints.filter((j) => j.leaking);
      let target;
      if (leaking.length > 0) {
        leaking.sort(
          (a, b) => Math.hypot(a.col - this.robot.col, a.row - this.robot.row) - Math.hypot(b.col - this.robot.col, b.row - this.robot.row)
        );
        target = { col: leaking[0].col, row: leaking[0].row };
      } else {
        target = { col: 5, row: 2 };
      }
      this.robot.sonarPath = this.findOptimalPath({ col: startCol, row: startRow }, target);
    }
    findOptimalPath(start, goal) {
      const key = (c, r) => `${c},${r}`;
      const dist = /* @__PURE__ */ new Map();
      const prev = /* @__PURE__ */ new Map();
      const visited = /* @__PURE__ */ new Set();
      const queue = [{ col: start.col, row: start.row, cost: 0 }];
      dist.set(key(start.col, start.row), 0);
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      while (queue.length > 0) {
        queue.sort((a, b) => a.cost - b.cost);
        const curr = queue.shift();
        const ck = key(curr.col, curr.row);
        if (visited.has(ck)) continue;
        visited.add(ck);
        if (curr.col === goal.col && curr.row === goal.row) break;
        for (const [dc, dr] of dirs) {
          const nc = curr.col + dc;
          const nr = curr.row + dr;
          if (nc < 0 || nc >= GRID_COLS || nr < 0 || nr >= GRID_ROWS) continue;
          const nk = key(nc, nr);
          if (visited.has(nk)) continue;
          const rock = this.rockGrid[nr][nc];
          const stepCost = rock === "pipe" ? 1 : rock === "soft" ? 1.35 : 3.5;
          const nextCost = curr.cost + stepCost;
          if (nextCost < (dist.get(nk) ?? Infinity)) {
            dist.set(nk, nextCost);
            prev.set(nk, { col: curr.col, row: curr.row });
            queue.push({ col: nc, row: nr, cost: nextCost });
          }
        }
      }
      const path = [];
      let cur = goal;
      while (cur) {
        path.push(cur);
        if (cur.col === start.col && cur.row === start.row) break;
        cur = prev.get(key(cur.col, cur.row));
      }
      return path.reverse();
    }
    triggerTremor(count = 1) {
      const intact = this.joints.filter((j) => !j.leaking);
      const fractured = [];
      for (let i = 0; i < count && intact.length > 0; i++) {
        const idx = Math.floor(this.nextRand() * intact.length);
        const chosen = intact.splice(idx, 1)[0];
        chosen.leaking = true;
        chosen.repairProgress = 0;
        fractured.push(chosen);
      }
      if (this.robot.sonarRevealTimer > 0) {
        this.recomputeSonarPath();
      }
      return fractured;
    }
    step(dt, inputX, inputY) {
      const events = [];
      const clampedDt = Math.min(Math.max(dt, 0), 0.1);
      if (this.robot.sonarWaveRadius > 0) {
        this.robot.sonarWaveRadius += clampedDt * 8.5;
        if (this.robot.sonarWaveRadius > 14) {
          this.robot.sonarWaveRadius = 0;
        }
      }
      if (this.robot.sonarCooldown > 0) {
        this.robot.sonarCooldown = Math.max(0, this.robot.sonarCooldown - clampedDt);
      }
      if (this.robot.sonarRevealTimer > 0) {
        this.robot.sonarRevealTimer = Math.max(0, this.robot.sonarRevealTimer - clampedDt);
        if (this.robot.sonarRevealTimer === 0) {
          this.robot.sonarPath = [];
        }
      }
      if (this.screen !== "playing") {
        return events;
      }
      this.elapsed += clampedDt;
      if (this.alertCooldown > 0) this.alertCooldown -= clampedDt;
      const totalDayFloat = this.elapsed / DAY_DURATION_SEC;
      const newDay = Math.min(MAX_DAYS, Math.floor(totalDayFloat) + 1);
      if (newDay > this.day) {
        this.day = newDay;
        events.push({ type: "day_advance", message: `DAY ${this.day} BEGINS` });
      }
      this.dayProgress = Math.min(1, totalDayFloat - (this.day - 1));
      if (totalDayFloat >= MAX_DAYS) {
        this.screen = "victory";
        this.score += 1e3;
        events.push({ type: "victory", message: "WINTER SHIFT COMPLETE!" });
        return events;
      }
      const sched = DAY_SCHEDULE[this.day - 1];
      const snapWindow = this.dayProgress >= 0.45 && this.dayProgress <= 0.8;
      const snapEnvelope = snapWindow ? Math.sin((this.dayProgress - 0.45) / 0.35 * Math.PI) : 0;
      this.coldSnapActive = snapEnvelope > 0.25;
      if (this.coldSnapActive && this.coldSnapNotifiedDay < this.day) {
        this.coldSnapNotifiedDay = this.day;
        events.push({ type: "cold_snap", message: `${sched.snapLabel}! ${sched.snapTempC}\xB0C` });
      }
      const wave = Math.sin(this.elapsed * 0.28) * 1.4;
      this.ambientTempC = sched.baseTempC + (sched.snapTempC - sched.baseTempC) * snapEnvelope + wave;
      this.weatherLabel = this.coldSnapActive ? sched.snapLabel : sched.label;
      const windFluct = Math.sin(this.elapsed * 0.45) * 2.1 + Math.cos(this.elapsed * 0.19) * 1.2;
      this.renewableCapKW = Math.max(
        14.5,
        Math.min(27, 19.2 + sched.windBonusKW + (this.coldSnapActive ? 2.2 : 0) + windFluct)
      );
      this.tremorTimer -= clampedDt;
      if (this.tremorTimer <= 0) {
        const leakCount = this.day >= 4 && this.nextRand() < 0.35 ? 2 : 1;
        const fractured = this.triggerTremor(leakCount);
        if (fractured.length > 0) {
          events.push({
            type: "tremor",
            message: `TREMOR! ${fractured.map((f) => f.label).join(" & ")} FRACTURED`,
            jointId: fractured[0].id
          });
        }
        this.tremorTimer = Math.max(15, 24 - this.day * 1.8) + this.nextRand() * 6;
      }
      const activeLeaks = this.joints.filter((j) => j.leaking).length;
      if (activeLeaks > 0) {
        const dropRate = 0.045 * activeLeaks;
        this.pressure = Math.max(0.28, this.pressure - dropRate * clampedDt);
      } else {
        this.pressure = Math.min(1, this.pressure + 0.14 * clampedDt);
      }
      const effectiveFlow = this.pumpFlow + (this.overclock ? 0.45 : 0);
      const inPhaseChange = this.pressure >= 0.62 && effectiveFlow >= 0.5;
      this.regime = inPhaseChange ? "latent" : "sensible";
      const outdoorPenalty = Math.max(0, (-this.ambientTempC - 6) * 0.018);
      if (inPhaseChange) {
        const latentBoost = 1.65 * ((this.pressure - 0.55) / 0.45);
        this.cop = Math.max(2.9, Math.min(4.8, 3.15 + latentBoost - outdoorPenalty));
      } else {
        this.cop = Math.max(1.05, Math.min(1.85, 1.15 + this.pressure * 0.85 - outdoorPenalty * 0.4));
      }
      this.avgCopAccum = (this.avgCopAccum * this.copSamples + this.cop) / (this.copSamples + 1);
      this.copSamples++;
      const valveBoostCount = this.cottages.filter((c) => c.valve === "boost").length;
      const baseLoad = 5.2 + this.pumpFlow * 10.2 + valveBoostCount * 0.7;
      this.gridLoadKW = this.overclock ? baseLoad * 1.38 : baseLoad;
      if (this.gridLoadKW > this.renewableCapKW) {
        const overloadRatio = (this.gridLoadKW - this.renewableCapKW) / 6;
        this.gridStress = Math.min(1, this.gridStress + (0.09 + overloadRatio * 0.08) * clampedDt);
        if (this.alertCooldown <= 0) {
          this.alertCooldown = 3.5;
          events.push({ type: "alert", message: "GRID OVERLOAD! REDUCE FLOW OR OVERCLOCK" });
        }
        if (this.gridStress >= 1) {
          this.screen = "gameover";
          this.failReason = "Electrical grid tripped from sustained overload above renewable capacity.";
          events.push({ type: "gameover", message: this.failReason });
          return events;
        }
      } else {
        this.gridStress = Math.max(0, this.gridStress - 0.16 * clampedDt);
      }
      if (this.overclock) {
        this.wear = Math.min(100, this.wear + 2.55 * clampedDt);
      } else {
        this.wear = Math.min(100, this.wear + 0.12 * this.pumpFlow * clampedDt);
      }
      if (this.wear >= 100) {
        this.wear = 68;
        this.overclock = false;
        this.pressure = Math.max(0.35, this.pressure - 0.35);
        this.triggerTremor(2);
        events.push({ type: "rupture", message: "OVERCLOCK RUPTURE! 2 PIPE JOINTS BLOWN" });
      }
      const totalHeatKW = this.gridLoadKW * this.cop;
      let totalWeight = 0;
      for (const c of this.cottages) {
        totalWeight += VALVE_WEIGHTS[c.valve];
      }
      let sumTemp = 0;
      let frozenCottage = null;
      for (const c of this.cottages) {
        const share = totalWeight > 0 ? VALVE_WEIGHTS[c.valve] / totalWeight : 0.25;
        const branchLeak = this.joints.some((j) => j.leaking && j.branchCottage === c.id);
        const deliveryEff = branchLeak ? 0.48 : 1;
        c.heatInKW = totalHeatKW * share * deliveryEff;
        const deltaT = Math.max(0, c.tempC - this.ambientTempC);
        const heatLossKW = deltaT * 0.44;
        const netKW = c.heatInKW - heatLossKW;
        c.tempC = Math.max(-5, Math.min(28, c.tempC + netKW * 0.055 * clampedDt));
        sumTemp += c.tempC;
        if (c.tempC < 3.5) {
          c.freezeTimer += clampedDt;
          if (c.freezeTimer >= 6.5) {
            frozenCottage = c;
          }
        } else {
          c.freezeTimer = Math.max(0, c.freezeTimer - clampedDt * 1.5);
        }
      }
      const avgTemp = sumTemp / this.cottages.length;
      if (frozenCottage || avgTemp < 2) {
        this.screen = "gameover";
        this.failReason = frozenCottage ? `${frozenCottage.name} Cottage froze out! Route valves & repair leaks faster.` : "Village temperature dropped below freezing!";
        events.push({ type: "gameover", message: this.failReason });
        return events;
      }
      const warmCount = this.cottages.filter((c) => c.tempC >= 17.5).length;
      const copBonus = this.regime === "latent" ? 1.5 : 0.5;
      this.score += warmCount * 4.5 * copBonus * clampedDt;
      this.updateRobot(clampedDt, inputX, inputY, events);
      return events;
    }
    updateRobot(dt, inputX, inputY, events) {
      let vx = inputX;
      let vy = inputY;
      if (Math.hypot(vx, vy) > 0.05) {
        this.robot.targetCol = null;
        this.robot.targetRow = null;
        const len = Math.hypot(vx, vy);
        vx /= len;
        vy /= len;
      } else if (this.robot.targetCol !== null && this.robot.targetRow !== null) {
        const dx = this.robot.targetCol - this.robot.col;
        const dy = this.robot.targetRow - this.robot.row;
        const dist = Math.hypot(dx, dy);
        if (dist < 0.14) {
          this.robot.col = this.robot.targetCol;
          this.robot.row = this.robot.targetRow;
          this.robot.targetCol = null;
          this.robot.targetRow = null;
        } else {
          vx = dx / dist;
          vy = dy / dist;
        }
      }
      const cellC = Math.max(0, Math.min(GRID_COLS - 1, Math.round(this.robot.col)));
      const cellR = Math.max(0, Math.min(GRID_ROWS - 1, Math.round(this.robot.row)));
      const rock = this.rockGrid[cellR][cellC];
      const speedMult = rock === "pipe" ? 1.18 : rock === "soft" ? 0.95 : 0.42;
      const baseSpeed = 3.6;
      if (Math.abs(vx) > 0.05) {
        this.robot.facing = vx >= 0 ? 1 : -1;
      }
      this.robot.col = Math.max(0.35, Math.min(GRID_COLS - 0.35, this.robot.col + vx * baseSpeed * speedMult * dt));
      this.robot.row = Math.max(0.25, Math.min(GRID_ROWS - 0.25, this.robot.row + vy * baseSpeed * speedMult * dt));
      let clampingId = null;
      for (const j of this.joints) {
        if (!j.leaking) continue;
        const dist = Math.hypot(this.robot.col - j.col, this.robot.row - j.row);
        if (dist < 0.85) {
          clampingId = j.id;
          j.repairProgress += dt / 1.15;
          if (j.repairProgress >= 1) {
            j.leaking = false;
            j.repairProgress = 0;
            this.leaksRepaired++;
            this.score += 250;
            this.wear = Math.max(0, this.wear - 8);
            this.pressure = Math.min(1, this.pressure + 0.18);
            events.push({
              type: "repair",
              message: `${j.label} CLAMPED! +250`,
              jointId: j.id
            });
            if (this.robot.sonarRevealTimer > 0) {
              this.recomputeSonarPath();
            }
          }
          break;
        }
      }
      this.robot.clampingJointId = clampingId;
    }
    getSnapshot() {
      const avgCottageTempC = this.cottages.reduce((acc, c) => acc + c.tempC, 0) / Math.max(1, this.cottages.length);
      return {
        screen: this.screen,
        day: this.day,
        maxDays: MAX_DAYS,
        dayProgress: this.dayProgress,
        elapsed: this.elapsed,
        ambientTempC: this.ambientTempC,
        weatherLabel: this.weatherLabel,
        coldSnapActive: this.coldSnapActive,
        pumpFlow: this.pumpFlow,
        overclock: this.overclock,
        pressure: this.pressure,
        cop: this.cop,
        regime: this.regime,
        gridLoadKW: this.gridLoadKW,
        renewableCapKW: this.renewableCapKW,
        gridStress: this.gridStress,
        wear: this.wear,
        avgCottageTempC,
        score: Math.round(this.score),
        leaksRepaired: this.leaksRepaired,
        activeLeaks: this.joints.filter((j) => j.leaking).length,
        failReason: this.failReason,
        avgCopAccum: this.avgCopAccum
      };
    }
  };

  // src/scenes/MainScene.ts
  var VALVE_COLORS = {
    eco: { fill: 1789810, stroke: 6139362, label: "ECO" },
    normal: { fill: 1993554, stroke: 4770224, label: "STD" },
    boost: { fill: 10239258, stroke: 16747586, label: "MAX" }
  };
  var MainScene = class extends import_phaser.default.Scene {
    sim;
    audio;
    bestScore = 0;
    paused = false;
    isTouchDevice = false;
    // Layout
    layout;
    // Background & World visuals
    skyImage;
    rockTile;
    worldBgGfx;
    pipeGfx;
    fxGfx;
    windTurbine;
    hubSprite;
    botSprite;
    cottageVisuals = [];
    jointVisuals = [];
    // Particle arrays
    snowflakes = [];
    flowParticles = [];
    smokePuffs = [];
    smokeTimer = 0;
    // HUD
    hudGfx;
    dayText;
    avgTempText;
    scoreText;
    gridText;
    copText;
    wearText;
    bannerBg;
    bannerText;
    bannerTimer = 0;
    // Bottom dock buttons
    btnFlowMinus;
    btnFlowPlus;
    flowReadoutText;
    btnOverclock;
    overclockBg;
    overclockLabel;
    btnSonar;
    sonarBg;
    sonarLabel;
    btnMute;
    muteLabel;
    hintText;
    // Overlays (Title & End Screen)
    overlayContainer;
    overlayPanelGfx;
    overlayTitle;
    overlaySubtitle;
    overlayBody;
    overlayBtn;
    overlayBtnBg;
    overlayBtnLabel;
    // Input
    cursors;
    wasd;
    animTime = 0;
    onResizeBound;
    constructor() {
      super("MainScene");
    }
    preload() {
      this.load.image("winter_sky", "assets/backgrounds/winter_sky.png");
      this.load.image("rock_strata", "assets/backgrounds/rock_strata.png");
      this.load.spritesheet("cottage_states", "assets/sprites/cottage_states_2x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("wind_turbine", "assets/sprites/wind_turbine.png");
      this.load.image("repair_bot", "assets/sprites/repair_bot.png");
      this.load.image("heat_pump_hub", "assets/sprites/heat_pump_hub.png");
    }
    create() {
      this.paused = false;
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      this.sim = new ThermalSimulation();
      this.audio = new AudioManager(false);
      this.audio.init();
      loadSavedData().then((saved) => {
        this.bestScore = saved.bestScore;
        this.audio.setMuted(saved.muted);
        this.refreshMuteLabel();
      });
      this.computeLayout(this.scale.width, this.scale.height);
      this.skyImage = this.add.image(0, 0, "winter_sky").setOrigin(0.5, 0.5).setDepth(0);
      this.rockTile = this.add.tileSprite(0, 0, 100, 100, "rock_strata").setOrigin(0, 0).setDepth(1);
      this.worldBgGfx = this.add.graphics().setDepth(2);
      this.windTurbine = this.add.image(0, 0, "wind_turbine").setOrigin(0.5, 1).setDepth(4);
      this.pipeGfx = this.add.graphics().setDepth(5);
      this.hubSprite = this.add.image(0, 0, "heat_pump_hub").setOrigin(0.5, 0.5).setDepth(7);
      this.cottageVisuals = [];
      for (let i = 0; i < this.sim.cottages.length; i++) {
        const glow = this.add.circle(0, 0, 48, 16755251, 0.22).setDepth(3);
        const sprite = this.add.sprite(0, 0, "cottage_states", 0).setOrigin(0.5, 0.92).setDepth(4);
        const tempBg = this.add.graphics().setDepth(9);
        const tempText = this.add.text(0, 0, "20.5\xB0C", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "13px",
          color: "#fff4d6"
        }).setOrigin(0.5, 0.5).setDepth(10);
        const valveBg = this.add.circle(0, 0, 20, 1993554, 0.95).setStrokeStyle(2.5, 4770224);
        const valveText = this.add.text(0, 0, "STD", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#ffffff"
        }).setOrigin(0.5, 0.5);
        const valveContainer = this.add.container(0, 0, [valveBg, valveText]).setDepth(12).setInteractive(new import_phaser.default.Geom.Circle(0, 0, 24), import_phaser.default.Geom.Circle.Contains);
        valveContainer.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          this.audio.unlockAndStart();
          if (this.sim.screen !== "playing") return;
          this.sim.cycleValve(i);
          this.audio.play("valve");
          this.tweens.add({
            targets: valveContainer,
            scale: { from: 1.22, to: 1 },
            duration: 140,
            ease: "Back.easeOut"
          });
        });
        this.cottageVisuals.push({
          sprite,
          glow,
          tempBg,
          tempText,
          valveContainer,
          valveBg,
          valveText
        });
      }
      this.jointVisuals = [];
      for (let i = 0; i < this.sim.joints.length; i++) {
        const ring = this.add.circle(0, 0, 16, 16729139, 0).setStrokeStyle(2.5, 8308963, 0.65);
        const core = this.add.circle(0, 0, 6, 10082026, 0.9);
        const label = this.add.text(0, -22, "LEAK!", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "11px",
          color: "#ffdf6b",
          backgroundColor: "#7a1616",
          padding: { x: 4, y: 1 }
        }).setOrigin(0.5, 0.5).setVisible(false);
        const container = this.add.container(0, 0, [ring, core, label]).setDepth(11).setInteractive(new import_phaser.default.Geom.Circle(0, 0, 26), import_phaser.default.Geom.Circle.Contains);
        container.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          this.audio.unlockAndStart();
          if (this.sim.screen !== "playing") return;
          const j = this.sim.joints[i];
          this.sim.setRobotTarget(j.col, j.row);
        });
        this.jointVisuals.push({ container, ring, core, label });
      }
      this.botSprite = this.add.image(0, 0, "repair_bot").setOrigin(0.5, 0.5).setDepth(13);
      this.fxGfx = this.add.graphics().setDepth(14);
      this.buildHud();
      this.buildOverlay();
      this.initParticles();
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        W: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
        A: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
        S: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
        D: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
        SPACE: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
        O: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.O),
        Q: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.Q),
        E: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
        ENTER: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER)
      };
      this.wasd.SPACE.on("down", () => {
        this.audio.unlockAndStart();
        if (this.sim.screen === "playing") {
          this.handleSonarTrigger();
        } else {
          this.startNewRun();
        }
      });
      this.wasd.ENTER.on("down", () => {
        this.audio.unlockAndStart();
        if (this.sim.screen !== "playing") {
          this.startNewRun();
        }
      });
      this.wasd.O.on("down", () => {
        this.audio.unlockAndStart();
        if (this.sim.screen === "playing") this.handleOverclockToggle();
      });
      this.wasd.Q.on("down", () => {
        this.audio.unlockAndStart();
        if (this.sim.screen === "playing") {
          this.sim.adjustPumpFlow(-0.08);
          this.audio.play("valve");
        }
      });
      this.wasd.E.on("down", () => {
        this.audio.unlockAndStart();
        if (this.sim.screen === "playing") {
          this.sim.adjustPumpFlow(0.08);
          this.audio.play("valve");
        }
      });
      this.input.on("pointerdown", (pointer, currentlyOver) => {
        this.audio.unlockAndStart();
        if (this.sim.screen !== "playing") return;
        if (currentlyOver && currentlyOver.length > 0) return;
        if (pointer.y >= this.layout.ugTop - 10 && pointer.y <= this.layout.ugBottom + 10) {
          const { col, row } = this.screenToGrid(pointer.x, pointer.y);
          this.sim.setRobotTarget(col, row);
        }
      });
      this.onResizeBound = (gameSize) => {
        this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
      this.applyLayout();
      this.showOverlayForState("title");
      this.registerWindowHandle();
    }
    computeLayout(w, h) {
      const isCompact = w < 900 || h < 500;
      const topHudH = isCompact ? 54 : 62;
      const bottomDockH = isCompact ? 58 : 66;
      const playH = Math.max(200, h - topHudH - bottomDockH);
      const groundY = topHudH + Math.round(playH * 0.34);
      const ugTop = groundY + 18;
      const ugBottom = h - bottomDockH - 12;
      const sidePad = Math.max(20, Math.round(w * 0.04));
      const ugLeft = sidePad;
      const ugRight = w - sidePad;
      const cellW = (ugRight - ugLeft) / GRID_COLS;
      const cellH = Math.max(28, (ugBottom - ugTop) / GRID_ROWS);
      this.layout = {
        w,
        h,
        isCompact,
        topHudH,
        bottomDockH,
        groundY,
        ugTop,
        ugBottom,
        ugLeft,
        ugRight,
        cellW,
        cellH
      };
    }
    gridToScreen(col, row) {
      return {
        x: this.layout.ugLeft + (col + 0.5) * this.layout.cellW,
        y: this.layout.ugTop + (row + 0.5) * this.layout.cellH
      };
    }
    screenToGrid(x, y) {
      return {
        col: (x - this.layout.ugLeft) / this.layout.cellW - 0.5,
        row: (y - this.layout.ugTop) / this.layout.cellH - 0.5
      };
    }
    buildHud() {
      this.hudGfx = this.add.graphics().setDepth(20);
      const monoStyle = (size, color = "#eef7ff") => ({
        fontFamily: "SpaceMono, monospace",
        fontSize: size,
        color
      });
      this.dayText = this.add.text(0, 0, "DAY 1/5 \u2022 -6\xB0C", monoStyle("14px", "#dff4ff")).setOrigin(0, 0.5).setDepth(21);
      this.avgTempText = this.add.text(0, 0, "VILLAGE 20.7\xB0C", monoStyle("13px", "#ffd580")).setOrigin(0, 0.5).setDepth(21);
      this.scoreText = this.add.text(0, 0, "SCORE 0", monoStyle("13px", "#a9e5bb")).setOrigin(0, 0.5).setDepth(21);
      this.gridText = this.add.text(0, 0, "GRID 13.2/20.5 kW", monoStyle("13px", "#8ce0ff")).setOrigin(0, 0.5).setDepth(21);
      this.copText = this.add.text(0, 0, "COP 4.3 \u2022 LATENT", monoStyle("14px", "#6ef3a5")).setOrigin(0, 0.5).setDepth(21);
      this.wearText = this.add.text(0, 0, "WEAR 0%", monoStyle("13px", "#ffcf86")).setOrigin(0, 0.5).setDepth(21);
      const muteBg = this.add.rectangle(0, 0, 44, 38, 1451320, 0.92).setStrokeStyle(2, 5075862);
      this.muteLabel = this.add.text(0, 0, "SFX", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#dff4ff"
      }).setOrigin(0.5, 0.5);
      this.btnMute = this.add.container(0, 0, [muteBg, this.muteLabel]).setDepth(22).setInteractive(new import_phaser.default.Geom.Rectangle(-22, -19, 44, 38), import_phaser.default.Geom.Rectangle.Contains);
      this.btnMute.on("pointerdown", (p) => {
        p.event?.stopPropagation?.();
        this.audio.unlockAndStart();
        const muted = this.audio.toggleMute();
        saveData({ bestScore: this.bestScore, muted });
        this.refreshMuteLabel();
      });
      this.bannerBg = this.add.graphics().setDepth(23);
      this.bannerText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#fff4d6"
      }).setOrigin(0.5, 0.5).setDepth(24).setVisible(false);
      this.btnFlowMinus = this.makeDockButton("\u2212", 44, 40, 1782861, 6138345, () => {
        if (this.sim.screen !== "playing") return;
        this.sim.adjustPumpFlow(-0.08);
        this.audio.play("valve");
      });
      this.btnFlowPlus = this.makeDockButton("+", 44, 40, 1782861, 6138345, () => {
        if (this.sim.screen !== "playing") return;
        this.sim.adjustPumpFlow(0.08);
        this.audio.play("valve");
      });
      this.flowReadoutText = this.add.text(0, 0, "PUMP 78%", monoStyle("13px", "#cdeaff")).setOrigin(0.5, 0.5).setDepth(22);
      this.overclockBg = this.add.graphics();
      this.overclockLabel = this.add.text(0, 0, "OVERCLOCK: OFF", monoStyle("13px", "#ffe6c2")).setOrigin(0.5, 0.5);
      this.btnOverclock = this.add.container(0, 0, [this.overclockBg, this.overclockLabel]).setDepth(22).setInteractive(new import_phaser.default.Geom.Rectangle(-80, -20, 160, 40), import_phaser.default.Geom.Rectangle.Contains);
      this.btnOverclock.on("pointerdown", (p) => {
        p.event?.stopPropagation?.();
        this.audio.unlockAndStart();
        if (this.sim.screen === "playing") this.handleOverclockToggle();
      });
      this.sonarBg = this.add.graphics();
      this.sonarLabel = this.add.text(0, 0, "SONAR [SPACE]", monoStyle("13px", "#c8fbff")).setOrigin(0.5, 0.5);
      this.btnSonar = this.add.container(0, 0, [this.sonarBg, this.sonarLabel]).setDepth(22).setInteractive(new import_phaser.default.Geom.Rectangle(-78, -20, 156, 40), import_phaser.default.Geom.Rectangle.Contains);
      this.btnSonar.on("pointerdown", (p) => {
        p.event?.stopPropagation?.();
        this.audio.unlockAndStart();
        if (this.sim.screen === "playing") this.handleSonarTrigger();
      });
      const hintStr = this.isTouchDevice ? "Tap Underground: Bot  \u2022  Tap Valves: Heat  \u2022  Sonar: Reveal Rock" : "WASD / Click: Bot  \u2022  Space: Sonar  \u2022  O: Overclock  \u2022  Click Valves";
      this.hintText = this.add.text(0, 0, hintStr, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#9ec4df"
      }).setOrigin(1, 0.5).setDepth(22);
    }
    makeDockButton(label, w, h, fill, stroke, onClick) {
      const bg = this.add.rectangle(0, 0, w, h, fill, 0.95).setStrokeStyle(2, stroke);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5);
      const container = this.add.container(0, 0, [bg, txt]).setDepth(22).setInteractive(new import_phaser.default.Geom.Rectangle(-w / 2, -h / 2, w, h), import_phaser.default.Geom.Rectangle.Contains);
      container.on("pointerdown", (p) => {
        p.event?.stopPropagation?.();
        this.audio.unlockAndStart();
        onClick();
        this.tweens.add({ targets: container, scale: { from: 0.9, to: 1 }, duration: 100 });
      });
      return container;
    }
    buildOverlay() {
      this.overlayPanelGfx = this.add.graphics();
      this.overlayTitle = this.add.text(0, -108, "FROSTLINE THERMAL GRID", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "32px",
        color: "#fff4d6"
      }).setOrigin(0.5, 0.5);
      this.overlaySubtitle = this.add.text(0, -68, "Phase-Change Geothermal Village Network", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#7ce7ff"
      }).setOrigin(0.5, 0.5);
      this.overlayBody = this.add.text(0, 2, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#d9ecfa",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5, 0.5);
      this.overlayBtnBg = this.add.graphics();
      this.overlayBtnLabel = this.add.text(0, 0, "START SHIFT", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#102030"
      }).setOrigin(0.5, 0.5);
      this.overlayBtn = this.add.container(0, 108, [this.overlayBtnBg, this.overlayBtnLabel]).setInteractive(new import_phaser.default.Geom.Rectangle(-110, -24, 220, 48), import_phaser.default.Geom.Rectangle.Contains);
      this.overlayBtn.on("pointerdown", (p) => {
        p.event?.stopPropagation?.();
        this.audio.unlockAndStart();
        this.startNewRun();
      });
      this.overlayContainer = this.add.container(0, 0, [
        this.overlayPanelGfx,
        this.overlayTitle,
        this.overlaySubtitle,
        this.overlayBody,
        this.overlayBtn
      ]).setDepth(40);
    }
    showOverlayForState(mode) {
      const snap = this.sim.getSnapshot();
      const isCompact = this.layout.isCompact;
      const panelW = Math.min(this.layout.w - 32, isCompact ? 520 : 600);
      const panelH = Math.min(this.layout.h - 32, isCompact ? 290 : 340);
      this.overlayPanelGfx.clear();
      this.overlayPanelGfx.fillStyle(396310, 0.56);
      this.overlayPanelGfx.fillRect(-this.layout.w, -this.layout.h, this.layout.w * 2, this.layout.h * 2);
      this.overlayPanelGfx.fillStyle(1056046, 0.95);
      this.overlayPanelGfx.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
      this.overlayPanelGfx.lineStyle(3, 14197588, 0.95);
      this.overlayPanelGfx.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 16);
      this.overlayPanelGfx.lineStyle(1, 6015208, 0.45);
      this.overlayPanelGfx.strokeRoundedRect(-panelW / 2 + 6, -panelH / 2 + 6, panelW - 12, panelH - 12, 12);
      this.overlayBtnBg.clear();
      this.overlayBtnBg.fillStyle(16758861, 1);
      this.overlayBtnBg.fillRoundedRect(-110, -23, 220, 46, 10);
      this.overlayBtnBg.lineStyle(2, 16773314, 1);
      this.overlayBtnBg.strokeRoundedRect(-110, -23, 220, 46, 10);
      this.overlayTitle.setFontSize(isCompact ? "22px" : "28px");
      this.overlayTitle.setY(-panelH * 0.36);
      this.overlaySubtitle.setFontSize(isCompact ? "12px" : "13px");
      this.overlaySubtitle.setY(-panelH * 0.23);
      this.overlayBody.setFontSize(isCompact ? "12px" : "14px");
      this.overlayBody.setWordWrapWidth(panelW - 44, true);
      this.overlayBody.setY(panelH * 0.03);
      this.overlayBtn.setY(panelH * 0.34);
      if (mode === "title") {
        this.overlayTitle.setText("FROSTLINE THERMAL GRID");
        this.overlaySubtitle.setText("Geothermal Phase-Change Heat Pump Sim");
        this.overlayBody.setText(
          "Keep 4 Nordic cottages warm across 5 winter days within renewable power.\n\u2022 Phase-change coils boost COP 3\xD7 over sensible heat \u2014 protect pressure!\n\u2022 Overclock boosts heat in Cold Snaps, but accelerates equipment wear.\n\u2022 Guide Repair Bot (WASD / Click) & Sonar (Space) to clamp leaks."
        );
        this.overlayBtnLabel.setText("START SHIFT");
      } else if (mode === "victory") {
        this.overlayTitle.setText("WINTER SHIFT COMPLETE!");
        this.overlaySubtitle.setText(`SCORE ${snap.score}  \u2022  BEST ${this.bestScore}`);
        this.overlayBody.setText(
          `All 4 cottages stayed cozy across all 5 winter days!
Average COP: ${snap.avgCopAccum.toFixed(2)}   \u2022   Leaks Clamped: ${snap.leaksRepaired}
Clean geothermal phase-change engineering kept the village glowing.`
        );
        this.overlayBtnLabel.setText("PLAY AGAIN");
      } else {
        this.overlayTitle.setText("THERMAL GRID OUTAGE");
        this.overlaySubtitle.setText(`DAY ${snap.day}/5  \u2022  SCORE ${snap.score}  \u2022  BEST ${this.bestScore}`);
        this.overlayBody.setText(
          `${snap.failReason}
Average COP: ${snap.avgCopAccum.toFixed(2)}   \u2022   Leaks Clamped: ${snap.leaksRepaired}`
        );
        this.overlayBtnLabel.setText("TRY AGAIN");
      }
      this.overlayContainer.setPosition(this.layout.w / 2, this.layout.h / 2);
      this.overlayContainer.setVisible(true);
    }
    startNewRun() {
      this.sim.reset("playing");
      this.overlayContainer.setVisible(false);
      this.audio.play("overclock");
      this.showBanner("SHIFT STARTED \u2014 KEEP PHASE-CHANGE COP HIGH!", 3.2);
    }
    handleSonarTrigger() {
      if (this.sim.triggerSonar()) {
        this.audio.play("sonar");
      }
    }
    handleOverclockToggle() {
      const on = this.sim.toggleOverclock();
      this.audio.play(on ? "overclock" : "valve");
      this.showBanner(on ? "OVERCLOCK ENGAGED! +HEAT / ++WEAR" : "OVERCLOCK DISENGAGED", 2);
    }
    refreshMuteLabel() {
      if (this.muteLabel) {
        this.muteLabel.setText(this.audio.isMuted() ? "MUTE" : "SFX");
        this.muteLabel.setColor(this.audio.isMuted() ? "#ff8b8b" : "#dff4ff");
      }
    }
    showBanner(msg, duration = 2.6) {
      this.bannerText.setText(msg).setVisible(true);
      this.bannerTimer = duration;
    }
    initParticles() {
      this.snowflakes = [];
      for (let i = 0; i < 60; i++) {
        this.snowflakes.push({
          x: Math.random() * this.layout.w,
          y: Math.random() * this.layout.groundY,
          r: 1.2 + Math.random() * 2.2,
          vy: 18 + Math.random() * 28,
          vx: -10 + Math.random() * 20,
          alpha: 0.4 + Math.random() * 0.5
        });
      }
      this.flowParticles = [];
      for (let b = 0; b < 4; b++) {
        for (let k = 0; k < 5; k++) {
          this.flowParticles.push({ t: k / 5, speed: 0.32, branch: b, hot: true });
          this.flowParticles.push({ t: (k + 0.5) / 5, speed: 0.28, branch: b, hot: false });
        }
      }
      for (let k = 0; k < 14; k++) {
        this.flowParticles.push({ t: k / 14, speed: 0.22, branch: -1, hot: false });
      }
    }
    applyLayout() {
      const L = this.layout;
      const skyH = L.groundY + 26;
      this.skyImage.setPosition(L.w / 2, skyH / 2 - 4);
      const skyScale = Math.max(L.w / 2048, (skyH + 16) / 1024);
      this.skyImage.setScale(skyScale);
      this.rockTile.setPosition(0, L.groundY);
      this.rockTile.setSize(L.w, L.h - L.groundY);
      this.rockTile.setTileScale(0.55, 0.55);
      const turbineScale = Math.min(0.42, (L.groundY - L.topHudH) / 360);
      this.windTurbine.setPosition(Math.max(48, L.w * 0.075), L.groundY + 6).setScale(turbineScale);
      const hubPos = this.gridToScreen(5.5, 2);
      const hubScale = Math.min(0.28, L.cellH * 1.65 / 256);
      this.hubSprite.setPosition(hubPos.x, hubPos.y).setScale(hubScale);
      const cottageCols = [2, 4, 7, 9];
      const cottageScale = Math.min(0.32, (L.groundY - L.topHudH) / 340);
      for (let i = 0; i < this.sim.cottages.length; i++) {
        const cx = this.gridToScreen(cottageCols[i], 0).x;
        const cy = L.groundY + 8;
        const vis = this.cottageVisuals[i];
        vis.sprite.setPosition(cx, cy).setScale(cottageScale);
        vis.glow.setPosition(cx, cy - 34 * (cottageScale / 0.28)).setRadius(44 * (cottageScale / 0.28));
        const badgeY = Math.max(L.topHudH + 15, cy - 112 * (cottageScale / 0.3));
        vis.tempText.setPosition(cx, badgeY);
        const valveY = L.ugTop + L.cellH * 0.22;
        vis.valveContainer.setPosition(cx, valveY);
      }
      for (let i = 0; i < this.sim.joints.length; i++) {
        const j = this.sim.joints[i];
        const pos = this.gridToScreen(j.col, j.row);
        this.jointVisuals[i].container.setPosition(pos.x, pos.y);
      }
      const botScale = Math.min(0.26, L.cellH * 0.92 / 256);
      this.botSprite.setScale(botScale);
      const padX = L.isCompact ? 12 : 18;
      const row1Y = 18;
      const row2Y = L.isCompact ? 38 : 42;
      this.dayText.setPosition(padX, row1Y).setFontSize(L.isCompact ? "12px" : "14px");
      this.avgTempText.setPosition(padX, row2Y).setFontSize(L.isCompact ? "11px" : "13px");
      this.scoreText.setPosition(padX + (L.isCompact ? 132 : 162), row2Y).setFontSize(L.isCompact ? "11px" : "13px");
      const midX = Math.round(L.w * 0.37);
      this.gridText.setPosition(midX, row1Y).setFontSize(L.isCompact ? "11px" : "13px");
      this.copText.setPosition(midX + (L.isCompact ? 175 : 225), row1Y).setFontSize(L.isCompact ? "12px" : "14px");
      const rightZoneX = L.w - (L.isCompact ? 170 : 210);
      this.wearText.setPosition(rightZoneX, row1Y).setFontSize(L.isCompact ? "11px" : "13px");
      this.btnMute.setPosition(L.w - 32, L.topHudH / 2);
      this.bannerText.setPosition(L.w / 2, L.topHudH + 20);
      const dockY = L.h - L.bottomDockH / 2;
      const leftDock = L.isCompact ? 36 : 44;
      this.btnFlowMinus.setPosition(leftDock, dockY);
      this.flowReadoutText.setPosition(leftDock + 66, dockY).setFontSize(L.isCompact ? "12px" : "13px");
      this.btnFlowPlus.setPosition(leftDock + 132, dockY);
      const ocX = leftDock + (L.isCompact ? 248 : 265);
      this.btnOverclock.setPosition(ocX, dockY);
      const sonarX = ocX + (L.isCompact ? 168 : 176);
      this.btnSonar.setPosition(sonarX, dockY);
      this.hintText.setPosition(L.w - 16, dockY).setVisible(L.w >= 960);
      if (this.overlayContainer.visible && this.sim.screen !== "playing") {
        this.showOverlayForState(this.sim.screen);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      if (this.paused) return;
      this.stepFrame(dt);
    }
    stepFrame(dt) {
      this.animTime += dt;
      let ix = 0;
      let iy = 0;
      if (this.sim.screen === "playing") {
        if (this.cursors.left.isDown || this.wasd.A.isDown) ix -= 1;
        if (this.cursors.right.isDown || this.wasd.D.isDown) ix += 1;
        if (this.cursors.up.isDown || this.wasd.W.isDown) iy -= 1;
        if (this.cursors.down.isDown || this.wasd.S.isDown) iy += 1;
        const pads = navigator.getGamepads?.();
        if (pads) {
          for (const p of pads) {
            if (!p) continue;
            if (Math.abs(p.axes[0] ?? 0) > 0.2) ix += p.axes[0];
            if (Math.abs(p.axes[1] ?? 0) > 0.2) iy += p.axes[1];
            if (p.buttons[0]?.pressed) this.handleSonarTrigger();
          }
        }
      }
      const events = this.sim.step(dt, ix, iy);
      this.processSimEvents(events);
      this.audio.updatePumpHum(this.sim.screen === "playing", this.sim.pumpFlow, this.sim.overclock);
      this.updateParticles(dt);
      this.renderWorld();
      this.renderHud();
      this.syncWindowHandle();
    }
    processSimEvents(events) {
      for (const ev of events) {
        if (ev.type === "tremor") {
          this.audio.play("tremor");
          this.cameras.main.shake(420, 8e-3);
          if (ev.message) this.showBanner(ev.message, 3.5);
        } else if (ev.type === "rupture") {
          this.audio.play("tremor");
          this.audio.play("alert");
          this.cameras.main.shake(600, 0.014);
          if (ev.message) this.showBanner(ev.message, 4);
        } else if (ev.type === "repair") {
          this.audio.play("repair");
          if (ev.message) this.showBanner(ev.message, 2.2);
        } else if (ev.type === "cold_snap") {
          this.audio.play("alert");
          if (ev.message) this.showBanner(ev.message, 3.6);
        } else if (ev.type === "alert") {
          this.audio.play("alert");
          if (ev.message) this.showBanner(ev.message, 2.6);
        } else if (ev.type === "day_advance") {
          if (ev.message) this.showBanner(ev.message, 2.5);
        } else if (ev.type === "victory" || ev.type === "gameover") {
          const finalScore = Math.round(this.sim.score);
          if (finalScore > this.bestScore) {
            this.bestScore = finalScore;
            saveData({ bestScore: this.bestScore, muted: this.audio.isMuted() });
          }
          this.audio.play(ev.type === "victory" ? "repair" : "alert");
          this.showOverlayForState(ev.type);
        }
      }
    }
    updateParticles(dt) {
      const L = this.layout;
      const windMult = this.sim.coldSnapActive ? 2.4 : 1;
      for (const s of this.snowflakes) {
        s.y += s.vy * windMult * dt;
        s.x += (s.vx * windMult + Math.sin(this.animTime * 1.5 + s.y * 0.02) * 14) * dt;
        if (s.y > L.groundY + 4) {
          s.y = L.topHudH;
          s.x = Math.random() * L.w;
        }
        if (s.x < 0) s.x += L.w;
        if (s.x > L.w) s.x -= L.w;
      }
      const flowMult = (this.sim.pumpFlow + (this.sim.overclock ? 0.55 : 0)) * (this.sim.regime === "latent" ? 1.15 : 0.55);
      for (const p of this.flowParticles) {
        p.t = (p.t + p.speed * flowMult * dt) % 1;
      }
      this.smokeTimer -= dt;
      if (this.smokeTimer <= 0) {
        this.smokeTimer = 0.28;
        for (let i = 0; i < this.sim.cottages.length; i++) {
          const c = this.sim.cottages[i];
          if (c.tempC >= 16) {
            const vis = this.cottageVisuals[i];
            this.smokePuffs.push({
              x: vis.sprite.x + 22,
              y: vis.sprite.y - 68,
              r: 4 + Math.random() * 3,
              alpha: 0.45,
              vy: -16 - Math.random() * 10
            });
          }
        }
      }
      for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
        const puff = this.smokePuffs[i];
        puff.y += puff.vy * dt;
        puff.x += (8 + (this.sim.coldSnapActive ? 18 : 0)) * dt;
        puff.r += 5 * dt;
        puff.alpha -= 0.24 * dt;
        if (puff.alpha <= 0) this.smokePuffs.splice(i, 1);
      }
      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0) {
          this.bannerText.setVisible(false);
        }
      }
    }
    renderWorld() {
      const L = this.layout;
      const isLatent = this.sim.regime === "latent";
      this.worldBgGfx.clear();
      this.worldBgGfx.fillGradientStyle(726306, 726306, 7021076, 7021076, 0.05, 0.05, 0.55, 0.55);
      this.worldBgGfx.fillRect(0, L.ugTop + L.cellH * 2.5, L.w, L.h - (L.ugTop + L.cellH * 2.5));
      this.worldBgGfx.fillStyle(14479103, 1);
      this.worldBgGfx.fillRect(0, L.groundY - 4, L.w, 12);
      this.worldBgGfx.fillStyle(9353433, 1);
      this.worldBgGfx.fillRect(0, L.groundY + 7, L.w, 6);
      this.worldBgGfx.fillStyle(1780541, 1);
      this.worldBgGfx.fillRect(0, L.groundY + 13, L.w, 4);
      const sonarVis = Math.min(1, this.sim.robot.sonarRevealTimer / 2);
      for (let r = 0; r < GRID_ROWS; r++) {
        for (let c = 0; c < GRID_COLS; c++) {
          if (this.sim.rockGrid[r][c] === "granite") {
            const cx = L.ugLeft + c * L.cellW;
            const cy = L.ugTop + r * L.cellH;
            const alpha = 0.16 + sonarVis * 0.42;
            this.worldBgGfx.fillStyle(sonarVis > 0.05 ? 3886435 : 1450028, alpha);
            this.worldBgGfx.fillRoundedRect(cx + 4, cy + 4, L.cellW - 8, L.cellH - 8, 8);
            if (sonarVis > 0.05) {
              this.worldBgGfx.lineStyle(1.5, 6797265, sonarVis * 0.7);
              this.worldBgGfx.strokeRoundedRect(cx + 4, cy + 4, L.cellW - 8, L.cellH - 8, 8);
            }
          }
        }
      }
      this.pipeGfx.clear();
      const hubPos = this.gridToScreen(5.5, 2);
      const evapY1 = this.gridToScreen(2, 3).y;
      const evapY2 = this.gridToScreen(2, 4).y;
      const evapLeftX = this.gridToScreen(2, 3).x;
      const evapRightX = this.gridToScreen(9, 3).x;
      const manifoldY = this.gridToScreen(2, 0.55).y;
      const hotColor = isLatent ? 16734774 : 13199432;
      const hotGlow = isLatent ? 16747586 : 9391673;
      const coldColor = isLatent ? 2737654 : 4553629;
      const coldGlow = isLatent ? 7398655 : 3760765;
      const drawGlowingPipe = (x1, y1, x2, y2, core, glow) => {
        this.pipeGfx.lineStyle(12, glow, 0.26);
        this.pipeGfx.lineBetween(x1, y1, x2, y2);
        this.pipeGfx.lineStyle(6, core, 0.95);
        this.pipeGfx.lineBetween(x1, y1, x2, y2);
        this.pipeGfx.lineStyle(2, 16777215, 0.35);
        this.pipeGfx.lineBetween(x1, y1, x2, y2);
      };
      drawGlowingPipe(hubPos.x - 24, hubPos.y + 12, hubPos.x - 24, evapY1, coldColor, coldGlow);
      drawGlowingPipe(evapLeftX, evapY1, evapRightX, evapY1, coldColor, coldGlow);
      drawGlowingPipe(evapLeftX, evapY1, evapLeftX, evapY2, 8350975, 10194175);
      drawGlowingPipe(evapRightX, evapY1, evapRightX, evapY2, 8350975, 10194175);
      drawGlowingPipe(evapLeftX, evapY2, evapRightX, evapY2, 14047867, 16741775);
      drawGlowingPipe(hubPos.x + 24, evapY2, hubPos.x + 24, hubPos.y + 12, hotColor, hotGlow);
      const cottageCols = [2, 4, 7, 9];
      const c0x = this.gridToScreen(cottageCols[0], 0).x;
      const c3x = this.gridToScreen(cottageCols[3], 0).x;
      drawGlowingPipe(hubPos.x, hubPos.y - 14, hubPos.x, manifoldY, hotColor, hotGlow);
      drawGlowingPipe(c0x, manifoldY, c3x, manifoldY, hotColor, hotGlow);
      for (let i = 0; i < this.sim.cottages.length; i++) {
        const cx = this.gridToScreen(cottageCols[i], 0).x;
        drawGlowingPipe(cx - 5, manifoldY, cx - 5, L.groundY + 6, hotColor, hotGlow);
        drawGlowingPipe(cx + 5, L.groundY + 6, cx + 5, manifoldY + 18, coldColor, coldGlow);
      }
      for (const p of this.flowParticles) {
        if (p.branch === -1) {
          const x = import_phaser.default.Math.Linear(evapLeftX, evapRightX, p.t);
          const y = p.t < 0.5 ? evapY1 : evapY2;
          const col = p.t < 0.45 ? 9170687 : p.t < 0.7 ? 13802495 : 16752474;
          const rad = isLatent ? 4.2 : 2.6;
          this.pipeGfx.fillStyle(col, isLatent ? 0.95 : 0.55);
          this.pipeGfx.fillCircle(x, y, rad);
          if (isLatent) {
            this.pipeGfx.lineStyle(1.5, 16777215, 0.7);
            this.pipeGfx.strokeCircle(x, y, rad + 1.5);
          }
        } else {
          const cx = this.gridToScreen(cottageCols[p.branch], 0).x;
          const y = p.hot ? import_phaser.default.Math.Linear(manifoldY, L.groundY + 8, p.t) : import_phaser.default.Math.Linear(L.groundY + 8, manifoldY + 14, p.t);
          const x = p.hot ? cx - 5 : cx + 5;
          const col = p.hot ? 16765286 : 8186111;
          const rad = isLatent ? p.hot ? 4.4 : 3.4 : 2.2;
          this.pipeGfx.fillStyle(col, isLatent ? 0.92 : 0.5);
          this.pipeGfx.fillCircle(x, y, rad);
        }
      }
      for (let i = 0; i < this.sim.cottages.length; i++) {
        const c = this.sim.cottages[i];
        const vis = this.cottageVisuals[i];
        const isCold = c.tempC < 14;
        vis.sprite.setFrame(isCold ? 1 : 0);
        const warmth = import_phaser.default.Math.Clamp((c.tempC - 12) / 10, 0, 1);
        vis.glow.setFillStyle(isCold ? 6473215 : 16755251, isCold ? 0.07 : 0.05 + warmth * 0.08);
        const tx = vis.tempText.x;
        const ty = vis.tempText.y;
        vis.tempBg.clear();
        const badgeColor = c.tempC >= 18 ? 1920318 : c.tempC >= 12 ? 7229213 : 8002596;
        const borderColor = c.tempC >= 18 ? 7271333 : c.tempC >= 12 ? 16764758 : 16739179;
        vis.tempBg.fillStyle(badgeColor, 0.92);
        vis.tempBg.fillRoundedRect(tx - 34, ty - 11, 68, 22, 7);
        vis.tempBg.lineStyle(1.5, borderColor, 0.95);
        vis.tempBg.strokeRoundedRect(tx - 34, ty - 11, 68, 22, 7);
        vis.tempText.setText(`${c.tempC.toFixed(1)}\xB0C`);
        const vc = VALVE_COLORS[c.valve];
        vis.valveBg.setFillStyle(vc.fill, 0.95).setStrokeStyle(2.5, vc.stroke);
        vis.valveText.setText(vc.label);
      }
      this.fxGfx.clear();
      for (let i = 0; i < this.sim.joints.length; i++) {
        const j = this.sim.joints[i];
        const jv = this.jointVisuals[i];
        const pos = this.gridToScreen(j.col, j.row);
        if (j.leaking) {
          const pulse = 0.5 + 0.5 * Math.sin(this.animTime * 9 + i);
          jv.ring.setFillStyle(16726832, 0.25 + pulse * 0.25).setStrokeStyle(3, 16739179, 0.95).setRadius(16 + pulse * 5);
          jv.core.setFillStyle(16768875, 1);
          jv.label.setVisible(true);
          for (let k = 0; k < 3; k++) {
            const phase = (this.animTime * 2.2 + k * 0.33 + i * 0.2) % 1;
            this.fxGfx.fillStyle(12121087, (1 - phase) * 0.65);
            this.fxGfx.fillCircle(pos.x + Math.sin(phase * 8 + k) * 7, pos.y - phase * 26, 3 + phase * 6);
          }
          if (j.repairProgress > 0) {
            this.fxGfx.lineStyle(4, 7271333, 1);
            this.fxGfx.beginPath();
            this.fxGfx.arc(
              pos.x,
              pos.y,
              24,
              -Math.PI / 2,
              -Math.PI / 2 + Math.PI * 2 * j.repairProgress
            );
            this.fxGfx.strokePath();
          }
        } else {
          jv.ring.setFillStyle(2045517, 0.5).setStrokeStyle(2, 6138345, 0.6).setRadius(11);
          jv.core.setFillStyle(10216191, 0.85);
          jv.label.setVisible(false);
        }
      }
      const botPos = this.gridToScreen(this.sim.robot.col, this.sim.robot.row);
      const bob = Math.sin(this.animTime * 6) * 1.8;
      this.botSprite.setPosition(botPos.x, botPos.y + bob);
      this.botSprite.setFlipX(this.sim.robot.facing < 0);
      if (this.sim.robot.targetCol !== null && this.sim.robot.targetRow !== null) {
        const tp = this.gridToScreen(this.sim.robot.targetCol, this.sim.robot.targetRow);
        this.fxGfx.lineStyle(2, 7403007, 0.75);
        this.fxGfx.strokeCircle(tp.x, tp.y, 10 + Math.sin(this.animTime * 8) * 2);
      }
      if (this.sim.robot.sonarWaveRadius > 0) {
        const rPx = this.sim.robot.sonarWaveRadius * L.cellW;
        const alpha = Math.max(0, 1 - this.sim.robot.sonarWaveRadius / 14);
        this.fxGfx.lineStyle(3.5, 5174271, alpha * 0.9);
        this.fxGfx.strokeCircle(botPos.x, botPos.y, rPx);
        this.fxGfx.lineStyle(1.5, 13172735, alpha * 0.5);
        this.fxGfx.strokeCircle(botPos.x, botPos.y, Math.max(4, rPx - 14));
      }
      if (this.sim.robot.sonarPath.length > 1 && this.sim.robot.sonarRevealTimer > 0) {
        const pathAlpha = Math.min(1, this.sim.robot.sonarRevealTimer / 2);
        this.fxGfx.lineStyle(3, 5439435, pathAlpha * 0.8);
        for (let k = 0; k < this.sim.robot.sonarPath.length - 1; k++) {
          const a = this.gridToScreen(this.sim.robot.sonarPath[k].col, this.sim.robot.sonarPath[k].row);
          const b = this.gridToScreen(this.sim.robot.sonarPath[k + 1].col, this.sim.robot.sonarPath[k + 1].row);
          this.fxGfx.lineBetween(a.x, a.y, b.x, b.y);
        }
        for (const node of this.sim.robot.sonarPath) {
          const np = this.gridToScreen(node.col, node.row);
          this.fxGfx.fillStyle(10420192, pathAlpha * 0.85);
          this.fxGfx.fillCircle(np.x, np.y, 4);
        }
      }
      if (this.sim.robot.clampingJointId !== null) {
        for (let s = 0; s < 5; s++) {
          const ang = this.animTime * 15 + s * 1.25;
          const dist = 10 + (this.animTime * 40 + s * 7) % 16;
          this.fxGfx.fillStyle(16769126, 0.95);
          this.fxGfx.fillCircle(botPos.x + Math.cos(ang) * dist, botPos.y + Math.sin(ang) * dist, 2.2);
        }
      }
      for (const puff of this.smokePuffs) {
        this.fxGfx.fillStyle(15135487, puff.alpha);
        this.fxGfx.fillCircle(puff.x, puff.y, puff.r);
      }
      for (const s of this.snowflakes) {
        this.fxGfx.fillStyle(16777215, s.alpha);
        this.fxGfx.fillCircle(s.x, s.y, s.r);
      }
    }
    renderHud() {
      const L = this.layout;
      const snap = this.sim.getSnapshot();
      this.hudGfx.clear();
      this.hudGfx.fillStyle(726308, 0.9);
      this.hudGfx.fillRect(0, 0, L.w, L.topHudH);
      this.hudGfx.lineStyle(2, 3495802, 0.9);
      this.hudGfx.lineBetween(0, L.topHudH, L.w, L.topHudH);
      this.hudGfx.fillStyle(726308, 0.92);
      this.hudGfx.fillRect(0, L.h - L.bottomDockH, L.w, L.bottomDockH);
      this.hudGfx.lineStyle(2, 3495802, 0.9);
      this.hudGfx.lineBetween(0, L.h - L.bottomDockH, L.w, L.h - L.bottomDockH);
      this.dayText.setText(
        `DAY ${snap.day}/${snap.maxDays} \u2022 ${snap.ambientTempC.toFixed(0)}\xB0C ${snap.weatherLabel}`
      );
      this.dayText.setColor(snap.coldSnapActive ? "#7ce7ff" : "#dff4ff");
      this.avgTempText.setText(`VILLAGE ${snap.avgCottageTempC.toFixed(1)}\xB0C`);
      this.avgTempText.setColor(
        snap.avgCottageTempC >= 18 ? "#ffd580" : snap.avgCottageTempC >= 13 ? "#ff9f43" : "#ff6b6b"
      );
      this.scoreText.setText(`SCORE ${snap.score}`);
      const midX = Math.round(L.w * 0.37);
      const barW = L.isCompact ? 155 : 200;
      const barY = L.isCompact ? 34 : 36;
      const overload = snap.gridLoadKW > snap.renewableCapKW;
      this.gridText.setText(`GRID ${snap.gridLoadKW.toFixed(1)}/${snap.renewableCapKW.toFixed(1)} kW`);
      this.gridText.setColor(overload ? "#ff6b6b" : "#8ce0ff");
      this.hudGfx.fillStyle(1583680, 1);
      this.hudGfx.fillRoundedRect(midX, barY, barW, 12, 4);
      const loadFrac = Math.min(1, snap.gridLoadKW / Math.max(1, snap.renewableCapKW * 1.2));
      const capFrac = Math.min(1, snap.renewableCapKW / Math.max(1, snap.renewableCapKW * 1.2));
      this.hudGfx.fillStyle(overload ? 16731469 : 3724191, 1);
      this.hudGfx.fillRoundedRect(midX, barY, Math.max(4, barW * loadFrac), 12, 4);
      this.hudGfx.lineStyle(2, 16774064, 1);
      this.hudGfx.lineBetween(midX + barW * capFrac, barY - 2, midX + barW * capFrac, barY + 14);
      const regimeTag = snap.regime === "latent" ? "LATENT" : "SENSIBLE!";
      this.copText.setText(`COP ${snap.cop.toFixed(1)} \u2022 ${regimeTag}`);
      this.copText.setColor(snap.regime === "latent" ? "#6ef3a5" : "#ff8c69");
      const copX = midX + (L.isCompact ? 175 : 225);
      const pBarW = L.isCompact ? 120 : 155;
      this.hudGfx.fillStyle(1583680, 1);
      this.hudGfx.fillRoundedRect(copX, barY, pBarW, 12, 4);
      this.hudGfx.fillStyle(snap.pressure >= 0.62 ? 5231045 : 16743252, 1);
      this.hudGfx.fillRoundedRect(copX, barY, Math.max(4, pBarW * snap.pressure), 12, 4);
      const wearX = L.w - (L.isCompact ? 170 : 210);
      const wearW = L.isCompact ? 105 : 138;
      this.wearText.setText(`WEAR ${Math.round(snap.wear)}%`);
      this.wearText.setColor(snap.wear > 75 ? "#ff6b6b" : snap.wear > 45 ? "#ffb84d" : "#ffcf86");
      this.hudGfx.fillStyle(1583680, 1);
      this.hudGfx.fillRoundedRect(wearX, barY, wearW, 12, 4);
      this.hudGfx.fillStyle(snap.wear > 75 ? 16731469 : snap.wear > 45 ? 16755002 : 6013118, 1);
      this.hudGfx.fillRoundedRect(wearX, barY, Math.max(2, wearW * (snap.wear / 100)), 12, 4);
      const totalProg = (snap.day - 1 + snap.dayProgress) / snap.maxDays;
      this.hudGfx.fillStyle(6542079, 0.9);
      this.hudGfx.fillRect(0, L.topHudH - 3, L.w * totalProg, 3);
      this.bannerBg.clear();
      if (this.bannerText.visible) {
        const bw = Math.max(220, this.bannerText.width + 28);
        this.bannerBg.fillStyle(1056819, 0.92);
        this.bannerBg.fillRoundedRect(L.w / 2 - bw / 2, L.topHudH + 7, bw, 26, 8);
        this.bannerBg.lineStyle(1.5, 16758861, 0.9);
        this.bannerBg.strokeRoundedRect(L.w / 2 - bw / 2, L.topHudH + 7, bw, 26, 8);
      }
      this.flowReadoutText.setText(`PUMP ${Math.round(snap.pumpFlow * 100)}%`);
      this.overclockBg.clear();
      const ocFill = snap.overclock ? 12073757 : 1715781;
      const ocStroke = snap.overclock ? 16757575 : 6063533;
      this.overclockBg.fillStyle(ocFill, 0.95);
      this.overclockBg.fillRoundedRect(-80, -20, 160, 40, 8);
      this.overclockBg.lineStyle(2, ocStroke, 1);
      this.overclockBg.strokeRoundedRect(-80, -20, 160, 40, 8);
      this.overclockLabel.setText(snap.overclock ? "OVERCLOCK: ON" : "OVERCLOCK: OFF");
      this.sonarBg.clear();
      const sonarReady = this.sim.robot.sonarCooldown <= 0;
      this.sonarBg.fillStyle(sonarReady ? 1332073 : 1582646, 0.95);
      this.sonarBg.fillRoundedRect(-78, -20, 156, 40, 8);
      this.sonarBg.lineStyle(2, sonarReady ? 5174271 : 3889264, 1);
      this.sonarBg.strokeRoundedRect(-78, -20, 156, 40, 8);
      this.sonarLabel.setText(
        sonarReady ? "SONAR [SPACE]" : `SONAR ${this.sim.robot.sonarCooldown.toFixed(1)}s`
      );
    }
    registerWindowHandle() {
      const sync = () => this.syncWindowHandle();
      window.game = {
        state: {
          screen: this.sim.screen,
          score: 0,
          lives: 4,
          day: 1,
          cop: 4.3,
          regime: "latent",
          avgTempC: 20.7,
          gridLoadKW: 13.2,
          renewableCapKW: 20.5,
          wear: 0,
          overclock: false,
          activeLeaks: 0,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepFrame(dt);
          }
          sync();
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startGame: () => {
          this.startNewRun();
          sync();
        },
        triggerSonar: () => {
          this.handleSonarTrigger();
          sync();
        },
        toggleOverclock: () => {
          this.handleOverclockToggle();
          sync();
        },
        triggerTremorForTest: () => {
          this.sim.triggerTremor(1);
          sync();
        }
      };
      sync();
    }
    syncWindowHandle() {
      if (!window.game) return;
      const snap = this.sim.getSnapshot();
      const botScreen = this.gridToScreen(this.sim.robot.col, this.sim.robot.row);
      window.game.state.screen = snap.screen === "victory" ? "gameover" : snap.screen;
      window.game.state.score = snap.score;
      window.game.state.lives = this.sim.cottages.filter((c) => c.tempC >= 10).length;
      window.game.state.day = snap.day;
      window.game.state.cop = Number(snap.cop.toFixed(2));
      window.game.state.regime = snap.regime;
      window.game.state.avgTempC = Number(snap.avgCottageTempC.toFixed(1));
      window.game.state.gridLoadKW = Number(snap.gridLoadKW.toFixed(1));
      window.game.state.renewableCapKW = Number(snap.renewableCapKW.toFixed(1));
      window.game.state.wear = Number(snap.wear.toFixed(1));
      window.game.state.overclock = snap.overclock;
      window.game.state.activeLeaks = snap.activeLeaks;
      window.game.state.player = { x: Math.round(botScreen.x), y: Math.round(botScreen.y) };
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
    try {
      if (document.fonts?.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      }
    } catch {
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0b1320",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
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
      scene: [MainScene]
    };
    new import_phaser2.default.Game(config);
  }
  boot();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWJrZVFINi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWFpblNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NpbXVsYXRpb24udHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE1haW5TY2VuZSB9IGZyb20gJy4vc2NlbmVzL01haW5TY2VuZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBwcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udCBpZiBmb250IGxvYWRlciB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBiMTMyMCcsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICAgIHNjZW5lOiBbTWFpblNjZW5lXSxcbiAgfTtcblxuICBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbn1cblxuYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRTYXZlZERhdGEsIHNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgR1JJRF9DT0xTLCBHUklEX1JPV1MsIFRoZXJtYWxTaW11bGF0aW9uIH0gZnJvbSAnLi4vc2ltdWxhdGlvbic7XG5pbXBvcnQgeyBTaW1FdmVudCwgVmFsdmVMZXZlbCB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFNub3dmbGFrZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG93UGFydGljbGUge1xuICB0OiBudW1iZXI7IC8vIFswLi4xXSBhbG9uZyBpdHMgbG9vcFxuICBzcGVlZDogbnVtYmVyO1xuICBicmFuY2g6IG51bWJlcjsgLy8gMC4uMyBmb3IgY290dGFnZSByaXNlcnMsIC0xIGZvciBkZWVwIGV2YXBvcmF0b3JcbiAgaG90OiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgU21va2VQdWZmIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHI6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIENvdHRhZ2VWaXN1YWwge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHRlbXBCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0ZW1wVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZhbHZlQ29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICB2YWx2ZUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2YWx2ZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xufVxuXG5pbnRlcmZhY2UgSm9pbnRWaXN1YWwge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGNvcmU6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgaXNDb21wYWN0OiBib29sZWFuO1xuICB0b3BIdWRIOiBudW1iZXI7XG4gIGJvdHRvbURvY2tIOiBudW1iZXI7XG4gIGdyb3VuZFk6IG51bWJlcjtcbiAgdWdUb3A6IG51bWJlcjtcbiAgdWdCb3R0b206IG51bWJlcjtcbiAgdWdMZWZ0OiBudW1iZXI7XG4gIHVnUmlnaHQ6IG51bWJlcjtcbiAgY2VsbFc6IG51bWJlcjtcbiAgY2VsbEg6IG51bWJlcjtcbn1cblxuY29uc3QgVkFMVkVfQ09MT1JTOiBSZWNvcmQ8VmFsdmVMZXZlbCwgeyBmaWxsOiBudW1iZXI7IHN0cm9rZTogbnVtYmVyOyBsYWJlbDogc3RyaW5nIH0+ID0ge1xuICBlY286IHsgZmlsbDogMHgxYjRmNzIsIHN0cm9rZTogMHg1ZGFkZTIsIGxhYmVsOiAnRUNPJyB9LFxuICBub3JtYWw6IHsgZmlsbDogMHgxZTZiNTIsIHN0cm9rZTogMHg0OGM5YjAsIGxhYmVsOiAnU1REJyB9LFxuICBib29zdDogeyBmaWxsOiAweDljM2QxYSwgc3Ryb2tlOiAweGZmOGM0MiwgbGFiZWw6ICdNQVgnIH0sXG59O1xuXG5leHBvcnQgY2xhc3MgTWFpblNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIHNpbSE6IFRoZXJtYWxTaW11bGF0aW9uO1xuICBwdWJsaWMgYXVkaW8hOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlID0gZmFsc2U7XG5cbiAgLy8gTGF5b3V0XG4gIHByaXZhdGUgbGF5b3V0ITogTGF5b3V0TWV0cmljcztcblxuICAvLyBCYWNrZ3JvdW5kICYgV29ybGQgdmlzdWFsc1xuICBwcml2YXRlIHNreUltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJvY2tUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgd29ybGRCZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwaXBlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdpbmRUdXJiaW5lITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGh1YlNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBib3RTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBjb3R0YWdlVmlzdWFsczogQ290dGFnZVZpc3VhbFtdID0gW107XG4gIHByaXZhdGUgam9pbnRWaXN1YWxzOiBKb2ludFZpc3VhbFtdID0gW107XG5cbiAgLy8gUGFydGljbGUgYXJyYXlzXG4gIHByaXZhdGUgc25vd2ZsYWtlczogU25vd2ZsYWtlW10gPSBbXTtcbiAgcHJpdmF0ZSBmbG93UGFydGljbGVzOiBGbG93UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHNtb2tlUHVmZnM6IFNtb2tlUHVmZltdID0gW107XG4gIHByaXZhdGUgc21va2VUaW1lciA9IDA7XG5cbiAgLy8gSFVEXG4gIHByaXZhdGUgaHVkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRheVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhdmdUZW1wVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGdyaWRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY29wVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHdlYXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYmFubmVyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhbm5lclRpbWVyID0gMDtcblxuICAvLyBCb3R0b20gZG9jayBidXR0b25zXG4gIHByaXZhdGUgYnRuRmxvd01pbnVzITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBidG5GbG93UGx1cyE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZmxvd1JlYWRvdXRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYnRuT3ZlcmNsb2NrITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBvdmVyY2xvY2tCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVyY2xvY2tMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJ0blNvbmFyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzb25hckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNvbmFyTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBidG5NdXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE92ZXJsYXlzIChUaXRsZSAmIEVuZCBTY3JlZW4pXG4gIHByaXZhdGUgb3ZlcmxheUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3ZlcmxheVBhbmVsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsYXlUaXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJsYXlTdWJ0aXRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJsYXlCb2R5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3ZlcmxheUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3ZlcmxheUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJsYXlCdG5MYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIElucHV0XG4gIHByaXZhdGUgY3Vyc29ycyE6IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIHdhc2QhOiB7XG4gICAgVzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBBOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFM6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTUEFDRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBPOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIFE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgRTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBFTlRFUjogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgfTtcblxuICBwcml2YXRlIGFuaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdNYWluU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2ludGVyX3NreScsICdhc3NldHMvYmFja2dyb3VuZHMvd2ludGVyX3NreS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JvY2tfc3RyYXRhJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9yb2NrX3N0cmF0YS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2NvdHRhZ2Vfc3RhdGVzJywgJ2Fzc2V0cy9zcHJpdGVzL2NvdHRhZ2Vfc3RhdGVzXzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2luZF90dXJiaW5lJywgJ2Fzc2V0cy9zcHJpdGVzL3dpbmRfdHVyYmluZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlcGFpcl9ib3QnLCAnYXNzZXRzL3Nwcml0ZXMvcmVwYWlyX2JvdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hlYXRfcHVtcF9odWInLCAnYXNzZXRzL3Nwcml0ZXMvaGVhdF9wdW1wX2h1Yi5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgICh3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgfHwgJ29udG91Y2hzdGFydCcgaW4gd2luZG93KTtcblxuICAgIHRoaXMuc2ltID0gbmV3IFRoZXJtYWxTaW11bGF0aW9uKCk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIoZmFsc2UpO1xuICAgIHRoaXMuYXVkaW8uaW5pdCgpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBiZXN0IHNjb3JlICYgbXV0ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICBsb2FkU2F2ZWREYXRhKCkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gc2F2ZWQuYmVzdFNjb3JlO1xuICAgICAgdGhpcy5hdWRpby5zZXRNdXRlZChzYXZlZC5tdXRlZCk7XG4gICAgICB0aGlzLnJlZnJlc2hNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIGxheWVyc1xuICAgIHRoaXMuc2t5SW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnd2ludGVyX3NreScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5yb2NrVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgMTAwLCAxMDAsICdyb2NrX3N0cmF0YScpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLndvcmxkQmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gMi4gQWJvdmUtZ3JvdW5kIHdpbmQgdHVyYmluZVxuICAgIHRoaXMud2luZFR1cmJpbmUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnd2luZF90dXJiaW5lJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyAzLiBVbmRlcmdyb3VuZCBwaXBlcyAmIGhlYXQgcHVtcCBodWJcbiAgICB0aGlzLnBpcGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuaHViU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2hlYXRfcHVtcF9odWInKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDcpO1xuXG4gICAgLy8gNC4gQ290dGFnZXMgJiBJbnRlcmFjdGl2ZSBWYWx2ZXNcbiAgICB0aGlzLmNvdHRhZ2VWaXN1YWxzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNpbS5jb3R0YWdlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZ2xvdyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA0OCwgMHhmZmFhMzMsIDAuMjIpLnNldERlcHRoKDMpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdjb3R0YWdlX3N0YXRlcycsIDApLnNldE9yaWdpbigwLjUsIDAuOTIpLnNldERlcHRoKDQpO1xuICAgICAgY29uc3QgdGVtcEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcbiAgICAgIGNvbnN0IHRlbXBUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJzIwLjVcdTAwQjBDJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY0ZDYnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTApO1xuXG4gICAgICAvLyBWYWx2ZSBpbnRlcmFjdGl2ZSBiYWRnZSBvbiBlYWNoIGNvdHRhZ2UncyBzdXBwbHkgcmlzZXJcbiAgICAgIGNvbnN0IHZhbHZlQmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMjAsIDB4MWU2YjUyLCAwLjk1KS5zZXRTdHJva2VTdHlsZSgyLjUsIDB4NDhjOWIwKTtcbiAgICAgIGNvbnN0IHZhbHZlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICdTVEQnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgY29uc3QgdmFsdmVDb250YWluZXIgPSB0aGlzLmFkZFxuICAgICAgICAuY29udGFpbmVyKDAsIDAsIFt2YWx2ZUJnLCB2YWx2ZVRleHRdKVxuICAgICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uQ2lyY2xlKDAsIDAsIDI0KSwgUGhhc2VyLkdlb20uQ2lyY2xlLkNvbnRhaW5zKTtcblxuICAgICAgdmFsdmVDb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIHRoaXMuc2ltLmN5Y2xlVmFsdmUoaSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndmFsdmUnKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB2YWx2ZUNvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZTogeyBmcm9tOiAxLjIyLCB0bzogMS4wIH0sXG4gICAgICAgICAgZHVyYXRpb246IDE0MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5jb3R0YWdlVmlzdWFscy5wdXNoKHtcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBnbG93LFxuICAgICAgICB0ZW1wQmcsXG4gICAgICAgIHRlbXBUZXh0LFxuICAgICAgICB2YWx2ZUNvbnRhaW5lcixcbiAgICAgICAgdmFsdmVCZyxcbiAgICAgICAgdmFsdmVUZXh0LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gNS4gUGlwZSBKb2ludCBOb2Rlc1xuICAgIHRoaXMuam9pbnRWaXN1YWxzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNpbS5qb2ludHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMTYsIDB4ZmY0NDMzLCAwLjApLnNldFN0cm9rZVN0eWxlKDIuNSwgMHg3ZWM4ZTMsIDAuNjUpO1xuICAgICAgY29uc3QgY29yZSA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA2LCAweDk5ZDZlYSwgMC45KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTIyLCAnTEVBSyEnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZGY2YicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzdhMTYxNicsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAxIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkXG4gICAgICAgIC5jb250YWluZXIoMCwgMCwgW3JpbmcsIGNvcmUsIGxhYmVsXSlcbiAgICAgICAgLnNldERlcHRoKDExKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLkNpcmNsZSgwLCAwLCAyNiksIFBoYXNlci5HZW9tLkNpcmNsZS5Db250YWlucyk7XG5cbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgY29uc3QgaiA9IHRoaXMuc2ltLmpvaW50c1tpXTtcbiAgICAgICAgdGhpcy5zaW0uc2V0Um9ib3RUYXJnZXQoai5jb2wsIGoucm93KTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmpvaW50VmlzdWFscy5wdXNoKHsgY29udGFpbmVyLCByaW5nLCBjb3JlLCBsYWJlbCB9KTtcbiAgICB9XG5cbiAgICAvLyA2LiBNYWludGVuYW5jZSBSb2JvdFxuICAgIHRoaXMuYm90U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3JlcGFpcl9ib3QnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDEzKTtcblxuICAgIC8vIDcuIEZvcmVncm91bmQgVkZYIGdyYXBoaWNzIChzbm93LCBzb25hciByaW5nLCBvcHRpbWFsIHBhdGgsIHN0ZWFtIGxlYWtzLCBzcGFya3MpXG4gICAgdGhpcy5meEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuXG4gICAgLy8gOC4gSFVEICYgRG9ja1xuICAgIHRoaXMuYnVpbGRIdWQoKTtcblxuICAgIC8vIDkuIFRpdGxlIC8gRW5kIE92ZXJsYXlcbiAgICB0aGlzLmJ1aWxkT3ZlcmxheSgpO1xuXG4gICAgLy8gMTAuIFBhcnRpY2xlc1xuICAgIHRoaXMuaW5pdFBhcnRpY2xlcygpO1xuXG4gICAgLy8gMTEuIElucHV0c1xuICAgIHRoaXMuY3Vyc29ycyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQhLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICB0aGlzLndhc2QgPSB7XG4gICAgICBXOiB0aGlzLmlucHV0LmtleWJvYXJkIS5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgQTogdGhpcy5pbnB1dC5rZXlib2FyZCEuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKSxcbiAgICAgIFM6IHRoaXMuaW5wdXQua2V5Ym9hcmQhLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICBEOiB0aGlzLmlucHV0LmtleWJvYXJkIS5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgU1BBQ0U6IHRoaXMuaW5wdXQua2V5Ym9hcmQhLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpLFxuICAgICAgTzogdGhpcy5pbnB1dC5rZXlib2FyZCEuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5PKSxcbiAgICAgIFE6IHRoaXMuaW5wdXQua2V5Ym9hcmQhLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUSksXG4gICAgICBFOiB0aGlzLmlucHV0LmtleWJvYXJkIS5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkUpLFxuICAgICAgRU5URVI6IHRoaXMuaW5wdXQua2V5Ym9hcmQhLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgIH07XG5cbiAgICB0aGlzLndhc2QuU1BBQ0Uub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVTb25hclRyaWdnZXIoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLndhc2QuRU5URVIub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgICBpZiAodGhpcy5zaW0uc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMud2FzZC5PLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLmhhbmRsZU92ZXJjbG9ja1RvZ2dsZSgpO1xuICAgIH0pO1xuICAgIHRoaXMud2FzZC5RLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2ltLmFkanVzdFB1bXBGbG93KC0wLjA4KTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd2YWx2ZScpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMud2FzZC5FLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2ltLmFkanVzdFB1bXBGbG93KDAuMDgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3ZhbHZlJyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBDbGljayAvIHRhcCBhbnl3aGVyZSB1bmRlcmdyb3VuZCB0byBtb3ZlIHJvYm90XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGN1cnJlbnRseU92ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0W10pID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKGN1cnJlbnRseU92ZXIgJiYgY3VycmVudGx5T3Zlci5sZW5ndGggPiAwKSByZXR1cm47XG4gICAgICBpZiAocG9pbnRlci55ID49IHRoaXMubGF5b3V0LnVnVG9wIC0gMTAgJiYgcG9pbnRlci55IDw9IHRoaXMubGF5b3V0LnVnQm90dG9tICsgMTApIHtcbiAgICAgICAgY29uc3QgeyBjb2wsIHJvdyB9ID0gdGhpcy5zY3JlZW5Ub0dyaWQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgICB0aGlzLnNpbS5zZXRSb2JvdFRhcmdldChjb2wsIHJvdyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZSBoYW5kbGVyXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmNvbXB1dGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoUGhhc2VyLlNjZW5lcy5FdmVudHMuU0hVVERPV04sICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgdGhpcy5zaG93T3ZlcmxheUZvclN0YXRlKCd0aXRsZScpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDUwMDtcbiAgICBjb25zdCB0b3BIdWRIID0gaXNDb21wYWN0ID8gNTQgOiA2MjtcbiAgICBjb25zdCBib3R0b21Eb2NrSCA9IGlzQ29tcGFjdCA/IDU4IDogNjY7XG4gICAgY29uc3QgcGxheUggPSBNYXRoLm1heCgyMDAsIGggLSB0b3BIdWRIIC0gYm90dG9tRG9ja0gpO1xuICAgIGNvbnN0IGdyb3VuZFkgPSB0b3BIdWRIICsgTWF0aC5yb3VuZChwbGF5SCAqIDAuMzQpO1xuICAgIGNvbnN0IHVnVG9wID0gZ3JvdW5kWSArIDE4O1xuICAgIGNvbnN0IHVnQm90dG9tID0gaCAtIGJvdHRvbURvY2tIIC0gMTI7XG4gICAgY29uc3Qgc2lkZVBhZCA9IE1hdGgubWF4KDIwLCBNYXRoLnJvdW5kKHcgKiAwLjA0KSk7XG4gICAgY29uc3QgdWdMZWZ0ID0gc2lkZVBhZDtcbiAgICBjb25zdCB1Z1JpZ2h0ID0gdyAtIHNpZGVQYWQ7XG4gICAgY29uc3QgY2VsbFcgPSAodWdSaWdodCAtIHVnTGVmdCkgLyBHUklEX0NPTFM7XG4gICAgY29uc3QgY2VsbEggPSBNYXRoLm1heCgyOCwgKHVnQm90dG9tIC0gdWdUb3ApIC8gR1JJRF9ST1dTKTtcblxuICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBpc0NvbXBhY3QsXG4gICAgICB0b3BIdWRILFxuICAgICAgYm90dG9tRG9ja0gsXG4gICAgICBncm91bmRZLFxuICAgICAgdWdUb3AsXG4gICAgICB1Z0JvdHRvbSxcbiAgICAgIHVnTGVmdCxcbiAgICAgIHVnUmlnaHQsXG4gICAgICBjZWxsVyxcbiAgICAgIGNlbGxILFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGdyaWRUb1NjcmVlbihjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmxheW91dC51Z0xlZnQgKyAoY29sICsgMC41KSAqIHRoaXMubGF5b3V0LmNlbGxXLFxuICAgICAgeTogdGhpcy5sYXlvdXQudWdUb3AgKyAocm93ICsgMC41KSAqIHRoaXMubGF5b3V0LmNlbGxILFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHNjcmVlblRvR3JpZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICBjb2w6ICh4IC0gdGhpcy5sYXlvdXQudWdMZWZ0KSAvIHRoaXMubGF5b3V0LmNlbGxXIC0gMC41LFxuICAgICAgcm93OiAoeSAtIHRoaXMubGF5b3V0LnVnVG9wKSAvIHRoaXMubGF5b3V0LmNlbGxIIC0gMC41LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG5cbiAgICBjb25zdCBtb25vU3R5bGUgPSAoc2l6ZTogc3RyaW5nLCBjb2xvciA9ICcjZWVmN2ZmJyk6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9PiAoe1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiBzaXplLFxuICAgICAgY29sb3IsXG4gICAgfSk7XG5cbiAgICB0aGlzLmRheVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdEQVkgMS81IFx1MjAyMiAtNlx1MDBCMEMnLCBtb25vU3R5bGUoJzE0cHgnLCAnI2RmZjRmZicpKS5zZXRPcmlnaW4oMCwgMC41KS5zZXREZXB0aCgyMSk7XG4gICAgdGhpcy5hdmdUZW1wVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1ZJTExBR0UgMjAuN1x1MDBCMEMnLCBtb25vU3R5bGUoJzEzcHgnLCAnI2ZmZDU4MCcpKS5zZXRPcmlnaW4oMCwgMC41KS5zZXREZXB0aCgyMSk7XG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTQ09SRSAwJywgbW9ub1N0eWxlKCcxM3B4JywgJyNhOWU1YmInKSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0RGVwdGgoMjEpO1xuICAgIHRoaXMuZ3JpZFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdHUklEIDEzLjIvMjAuNSBrVycsIG1vbm9TdHlsZSgnMTNweCcsICcjOGNlMGZmJykpLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDIxKTtcbiAgICB0aGlzLmNvcFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdDT1AgNC4zIFx1MjAyMiBMQVRFTlQnLCBtb25vU3R5bGUoJzE0cHgnLCAnIzZlZjNhNScpKS5zZXRPcmlnaW4oMCwgMC41KS5zZXREZXB0aCgyMSk7XG4gICAgdGhpcy53ZWFyVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1dFQVIgMCUnLCBtb25vU3R5bGUoJzEzcHgnLCAnI2ZmY2Y4NicpKS5zZXRPcmlnaW4oMCwgMC41KS5zZXREZXB0aCgyMSk7XG5cbiAgICAvLyBNdXRlIEJ1dHRvbiAodG9wLXJpZ2h0KVxuICAgIGNvbnN0IG11dGVCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCA0NCwgMzgsIDB4MTYyNTM4LCAwLjkyKS5zZXRTdHJva2VTdHlsZSgyLCAweDRkNzM5Nik7XG4gICAgdGhpcy5tdXRlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NGWCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZGZmNGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmJ0bk11dGUgPSB0aGlzLmFkZFxuICAgICAgLmNvbnRhaW5lcigwLCAwLCBbbXV0ZUJnLCB0aGlzLm11dGVMYWJlbF0pXG4gICAgICAuc2V0RGVwdGgoMjIpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMjIsIC0xOSwgNDQsIDM4KSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICB0aGlzLmJ0bk11dGUub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHNhdmVEYXRhKHsgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSwgbXV0ZWQgfSk7XG4gICAgICB0aGlzLnJlZnJlc2hNdXRlTGFiZWwoKTtcbiAgICB9KTtcblxuICAgIC8vIEV2ZW50IEJhbm5lciAoY2VudGVyZWQgYmVsb3cgdG9wIEhVRClcbiAgICB0aGlzLmJhbm5lckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMyk7XG4gICAgdGhpcy5iYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjRkNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIEJvdHRvbSBEb2NrIENvbnRyb2xzXG4gICAgdGhpcy5idG5GbG93TWludXMgPSB0aGlzLm1ha2VEb2NrQnV0dG9uKCdcdTIyMTInLCA0NCwgNDAsIDB4MWIzNDRkLCAweDVkYTllOSwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnNpbS5hZGp1c3RQdW1wRmxvdygtMC4wOCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3ZhbHZlJyk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5GbG93UGx1cyA9IHRoaXMubWFrZURvY2tCdXR0b24oJysnLCA0NCwgNDAsIDB4MWIzNDRkLCAweDVkYTllOSwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnNpbS5hZGp1c3RQdW1wRmxvdygwLjA4KTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgndmFsdmUnKTtcbiAgICB9KTtcbiAgICB0aGlzLmZsb3dSZWFkb3V0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUFVNUCA3OCUnLCBtb25vU3R5bGUoJzEzcHgnLCAnI2NkZWFmZicpKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICAvLyBPdmVyY2xvY2sgQnV0dG9uXG4gICAgdGhpcy5vdmVyY2xvY2tCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5vdmVyY2xvY2tMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnT1ZFUkNMT0NLOiBPRkYnLCBtb25vU3R5bGUoJzEzcHgnLCAnI2ZmZTZjMicpKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5idG5PdmVyY2xvY2sgPSB0aGlzLmFkZFxuICAgICAgLmNvbnRhaW5lcigwLCAwLCBbdGhpcy5vdmVyY2xvY2tCZywgdGhpcy5vdmVyY2xvY2tMYWJlbF0pXG4gICAgICAuc2V0RGVwdGgoMjIpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtODAsIC0yMCwgMTYwLCA0MCksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgdGhpcy5idG5PdmVyY2xvY2sub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgaWYgKHRoaXMuc2ltLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLmhhbmRsZU92ZXJjbG9ja1RvZ2dsZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gU29uYXIgUGluZyBCdXR0b25cbiAgICB0aGlzLnNvbmFyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc29uYXJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU09OQVIgW1NQQUNFXScsIG1vbm9TdHlsZSgnMTNweCcsICcjYzhmYmZmJykpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmJ0blNvbmFyID0gdGhpcy5hZGRcbiAgICAgIC5jb250YWluZXIoMCwgMCwgW3RoaXMuc29uYXJCZywgdGhpcy5zb25hckxhYmVsXSlcbiAgICAgIC5zZXREZXB0aCgyMilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC03OCwgLTIwLCAxNTYsIDQwKSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICB0aGlzLmJ0blNvbmFyLm9uKCdwb2ludGVyZG93bicsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcC5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGlmICh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5oYW5kbGVTb25hclRyaWdnZXIoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGhpbnRTdHIgPSB0aGlzLmlzVG91Y2hEZXZpY2VcbiAgICAgID8gJ1RhcCBVbmRlcmdyb3VuZDogQm90ICBcdTIwMjIgIFRhcCBWYWx2ZXM6IEhlYXQgIFx1MjAyMiAgU29uYXI6IFJldmVhbCBSb2NrJ1xuICAgICAgOiAnV0FTRCAvIENsaWNrOiBCb3QgIFx1MjAyMiAgU3BhY2U6IFNvbmFyICBcdTIwMjIgIE86IE92ZXJjbG9jayAgXHUyMDIyICBDbGljayBWYWx2ZXMnO1xuICAgIHRoaXMuaGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgaGludFN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM5ZWM0ZGYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZURvY2tCdXR0b24oXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGZpbGw6IG51bWJlcixcbiAgICBzdHJva2U6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkLFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCB3LCBoLCBmaWxsLCAwLjk1KS5zZXRTdHJva2VTdHlsZSgyLCBzdHJva2UpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkXG4gICAgICAuY29udGFpbmVyKDAsIDAsIFtiZywgdHh0XSlcbiAgICAgIC5zZXREZXB0aCgyMilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC13IC8gMiwgLWggLyAyLCB3LCBoKSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHA6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgb25DbGljaygpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogY29udGFpbmVyLCBzY2FsZTogeyBmcm9tOiAwLjksIHRvOiAxIH0sIGR1cmF0aW9uOiAxMDAgfSk7XG4gICAgfSk7XG4gICAgcmV0dXJuIGNvbnRhaW5lcjtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMub3ZlcmxheVBhbmVsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm92ZXJsYXlUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTA4LCAnRlJPU1RMSU5FIFRIRVJNQUwgR1JJRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGQ2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMub3ZlcmxheVN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC02OCwgJ1BoYXNlLUNoYW5nZSBHZW90aGVybWFsIFZpbGxhZ2UgTmV0d29yaycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjN2NlN2ZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMub3ZlcmxheUJvZHkgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMiwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZDllY2ZhJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMub3ZlcmxheUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm92ZXJsYXlCdG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RBUlQgU0hJRlQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnIzEwMjAzMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5vdmVybGF5QnRuID0gdGhpcy5hZGRcbiAgICAgIC5jb250YWluZXIoMCwgMTA4LCBbdGhpcy5vdmVybGF5QnRuQmcsIHRoaXMub3ZlcmxheUJ0bkxhYmVsXSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC0xMTAsIC0yNCwgMjIwLCA0OCksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgdGhpcy5vdmVybGF5QnRuLm9uKCdwb2ludGVyZG93bicsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcC5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lciA9IHRoaXMuYWRkXG4gICAgICAuY29udGFpbmVyKDAsIDAsIFtcbiAgICAgICAgdGhpcy5vdmVybGF5UGFuZWxHZngsXG4gICAgICAgIHRoaXMub3ZlcmxheVRpdGxlLFxuICAgICAgICB0aGlzLm92ZXJsYXlTdWJ0aXRsZSxcbiAgICAgICAgdGhpcy5vdmVybGF5Qm9keSxcbiAgICAgICAgdGhpcy5vdmVybGF5QnRuLFxuICAgICAgXSlcbiAgICAgIC5zZXREZXB0aCg0MCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dPdmVybGF5Rm9yU3RhdGUobW9kZTogJ3RpdGxlJyB8ICd2aWN0b3J5JyB8ICdnYW1lb3ZlcicpOiB2b2lkIHtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB0aGlzLmxheW91dC5pc0NvbXBhY3Q7XG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odGhpcy5sYXlvdXQudyAtIDMyLCBpc0NvbXBhY3QgPyA1MjAgOiA2MDApO1xuICAgIGNvbnN0IHBhbmVsSCA9IE1hdGgubWluKHRoaXMubGF5b3V0LmggLSAzMiwgaXNDb21wYWN0ID8gMjkwIDogMzQwKTtcblxuICAgIHRoaXMub3ZlcmxheVBhbmVsR2Z4LmNsZWFyKCk7XG4gICAgLy8gU3VidGxlIGRhcmsgdmlnbmV0dGUgYmVoaW5kIGNhcmRcbiAgICB0aGlzLm92ZXJsYXlQYW5lbEdmeC5maWxsU3R5bGUoMHgwNjBjMTYsIDAuNTYpO1xuICAgIHRoaXMub3ZlcmxheVBhbmVsR2Z4LmZpbGxSZWN0KC10aGlzLmxheW91dC53LCAtdGhpcy5sYXlvdXQuaCwgdGhpcy5sYXlvdXQudyAqIDIsIHRoaXMubGF5b3V0LmggKiAyKTtcblxuICAgIC8vIENvenkgTm9yZGljIGJyYXNzLWZyYW1lZCBzbGF0ZSBwbGF0ZVxuICAgIHRoaXMub3ZlcmxheVBhbmVsR2Z4LmZpbGxTdHlsZSgweDEwMWQyZSwgMC45NSk7XG4gICAgdGhpcy5vdmVybGF5UGFuZWxHZnguZmlsbFJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICB0aGlzLm92ZXJsYXlQYW5lbEdmeC5saW5lU3R5bGUoMywgMHhkOGEzNTQsIDAuOTUpO1xuICAgIHRoaXMub3ZlcmxheVBhbmVsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICB0aGlzLm92ZXJsYXlQYW5lbEdmeC5saW5lU3R5bGUoMSwgMHg1YmM4ZTgsIDAuNDUpO1xuICAgIHRoaXMub3ZlcmxheVBhbmVsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyICsgNiwgLXBhbmVsSCAvIDIgKyA2LCBwYW5lbFcgLSAxMiwgcGFuZWxIIC0gMTIsIDEyKTtcblxuICAgIHRoaXMub3ZlcmxheUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5vdmVybGF5QnRuQmcuZmlsbFN0eWxlKDB4ZmZiODRkLCAxKTtcbiAgICB0aGlzLm92ZXJsYXlCdG5CZy5maWxsUm91bmRlZFJlY3QoLTExMCwgLTIzLCAyMjAsIDQ2LCAxMCk7XG4gICAgdGhpcy5vdmVybGF5QnRuQmcubGluZVN0eWxlKDIsIDB4ZmZmMGMyLCAxKTtcbiAgICB0aGlzLm92ZXJsYXlCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtMTEwLCAtMjMsIDIyMCwgNDYsIDEwKTtcblxuICAgIHRoaXMub3ZlcmxheVRpdGxlLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcyMnB4JyA6ICcyOHB4Jyk7XG4gICAgdGhpcy5vdmVybGF5VGl0bGUuc2V0WSgtcGFuZWxIICogMC4zNik7XG4gICAgdGhpcy5vdmVybGF5U3VidGl0bGUuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzEycHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLm92ZXJsYXlTdWJ0aXRsZS5zZXRZKC1wYW5lbEggKiAwLjIzKTtcbiAgICB0aGlzLm92ZXJsYXlCb2R5LnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgdGhpcy5vdmVybGF5Qm9keS5zZXRXb3JkV3JhcFdpZHRoKHBhbmVsVyAtIDQ0LCB0cnVlKTtcbiAgICB0aGlzLm92ZXJsYXlCb2R5LnNldFkocGFuZWxIICogMC4wMyk7XG4gICAgdGhpcy5vdmVybGF5QnRuLnNldFkocGFuZWxIICogMC4zNCk7XG5cbiAgICBpZiAobW9kZSA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5vdmVybGF5VGl0bGUuc2V0VGV4dCgnRlJPU1RMSU5FIFRIRVJNQUwgR1JJRCcpO1xuICAgICAgdGhpcy5vdmVybGF5U3VidGl0bGUuc2V0VGV4dCgnR2VvdGhlcm1hbCBQaGFzZS1DaGFuZ2UgSGVhdCBQdW1wIFNpbScpO1xuICAgICAgdGhpcy5vdmVybGF5Qm9keS5zZXRUZXh0KFxuICAgICAgICAnS2VlcCA0IE5vcmRpYyBjb3R0YWdlcyB3YXJtIGFjcm9zcyA1IHdpbnRlciBkYXlzIHdpdGhpbiByZW5ld2FibGUgcG93ZXIuXFxuJyArXG4gICAgICAgICAgJ1x1MjAyMiBQaGFzZS1jaGFuZ2UgY29pbHMgYm9vc3QgQ09QIDNcdTAwRDcgb3ZlciBzZW5zaWJsZSBoZWF0IFx1MjAxNCBwcm90ZWN0IHByZXNzdXJlIVxcbicgK1xuICAgICAgICAgICdcdTIwMjIgT3ZlcmNsb2NrIGJvb3N0cyBoZWF0IGluIENvbGQgU25hcHMsIGJ1dCBhY2NlbGVyYXRlcyBlcXVpcG1lbnQgd2Vhci5cXG4nICtcbiAgICAgICAgICAnXHUyMDIyIEd1aWRlIFJlcGFpciBCb3QgKFdBU0QgLyBDbGljaykgJiBTb25hciAoU3BhY2UpIHRvIGNsYW1wIGxlYWtzLicsXG4gICAgICApO1xuICAgICAgdGhpcy5vdmVybGF5QnRuTGFiZWwuc2V0VGV4dCgnU1RBUlQgU0hJRlQnKTtcbiAgICB9IGVsc2UgaWYgKG1vZGUgPT09ICd2aWN0b3J5Jykge1xuICAgICAgdGhpcy5vdmVybGF5VGl0bGUuc2V0VGV4dCgnV0lOVEVSIFNISUZUIENPTVBMRVRFIScpO1xuICAgICAgdGhpcy5vdmVybGF5U3VidGl0bGUuc2V0VGV4dChgU0NPUkUgJHtzbmFwLnNjb3JlfSAgXHUyMDIyICBCRVNUICR7dGhpcy5iZXN0U2NvcmV9YCk7XG4gICAgICB0aGlzLm92ZXJsYXlCb2R5LnNldFRleHQoXG4gICAgICAgIGBBbGwgNCBjb3R0YWdlcyBzdGF5ZWQgY296eSBhY3Jvc3MgYWxsIDUgd2ludGVyIGRheXMhXFxuYCArXG4gICAgICAgICAgYEF2ZXJhZ2UgQ09QOiAke3NuYXAuYXZnQ29wQWNjdW0udG9GaXhlZCgyKX0gICBcdTIwMjIgICBMZWFrcyBDbGFtcGVkOiAke3NuYXAubGVha3NSZXBhaXJlZH1cXG5gICtcbiAgICAgICAgICBgQ2xlYW4gZ2VvdGhlcm1hbCBwaGFzZS1jaGFuZ2UgZW5naW5lZXJpbmcga2VwdCB0aGUgdmlsbGFnZSBnbG93aW5nLmAsXG4gICAgICApO1xuICAgICAgdGhpcy5vdmVybGF5QnRuTGFiZWwuc2V0VGV4dCgnUExBWSBBR0FJTicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm92ZXJsYXlUaXRsZS5zZXRUZXh0KCdUSEVSTUFMIEdSSUQgT1VUQUdFJyk7XG4gICAgICB0aGlzLm92ZXJsYXlTdWJ0aXRsZS5zZXRUZXh0KGBEQVkgJHtzbmFwLmRheX0vNSAgXHUyMDIyICBTQ09SRSAke3NuYXAuc2NvcmV9ICBcdTIwMjIgIEJFU1QgJHt0aGlzLmJlc3RTY29yZX1gKTtcbiAgICAgIHRoaXMub3ZlcmxheUJvZHkuc2V0VGV4dChcbiAgICAgICAgYCR7c25hcC5mYWlsUmVhc29ufVxcbmAgK1xuICAgICAgICAgIGBBdmVyYWdlIENPUDogJHtzbmFwLmF2Z0NvcEFjY3VtLnRvRml4ZWQoMil9ICAgXHUyMDIyICAgTGVha3MgQ2xhbXBlZDogJHtzbmFwLmxlYWtzUmVwYWlyZWR9YCxcbiAgICAgICk7XG4gICAgICB0aGlzLm92ZXJsYXlCdG5MYWJlbC5zZXRUZXh0KCdUUlkgQUdBSU4nKTtcbiAgICB9XG5cbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5sYXlvdXQudyAvIDIsIHRoaXMubGF5b3V0LmggLyAyKTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld1J1bigpOiB2b2lkIHtcbiAgICB0aGlzLnNpbS5yZXNldCgncGxheWluZycpO1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ292ZXJjbG9jaycpO1xuICAgIHRoaXMuc2hvd0Jhbm5lcignU0hJRlQgU1RBUlRFRCBcdTIwMTQgS0VFUCBQSEFTRS1DSEFOR0UgQ09QIEhJR0ghJywgMy4yKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU29uYXJUcmlnZ2VyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNpbS50cmlnZ2VyU29uYXIoKSkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzb25hcicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlT3ZlcmNsb2NrVG9nZ2xlKCk6IHZvaWQge1xuICAgIGNvbnN0IG9uID0gdGhpcy5zaW0udG9nZ2xlT3ZlcmNsb2NrKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KG9uID8gJ292ZXJjbG9jaycgOiAndmFsdmUnKTtcbiAgICB0aGlzLnNob3dCYW5uZXIob24gPyAnT1ZFUkNMT0NLIEVOR0FHRUQhICtIRUFUIC8gKytXRUFSJyA6ICdPVkVSQ0xPQ0sgRElTRU5HQUdFRCcsIDIuMCk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZUxhYmVsKSB7XG4gICAgICB0aGlzLm11dGVMYWJlbC5zZXRUZXh0KHRoaXMuYXVkaW8uaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCcpO1xuICAgICAgdGhpcy5tdXRlTGFiZWwuc2V0Q29sb3IodGhpcy5hdWRpby5pc011dGVkKCkgPyAnI2ZmOGI4YicgOiAnI2RmZjRmZicpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Jhbm5lcihtc2c6IHN0cmluZywgZHVyYXRpb24gPSAyLjYpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lclRleHQuc2V0VGV4dChtc2cpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5iYW5uZXJUaW1lciA9IGR1cmF0aW9uO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMuc25vd2ZsYWtlcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjA7IGkrKykge1xuICAgICAgdGhpcy5zbm93Zmxha2VzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdGhpcy5sYXlvdXQudyxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIHRoaXMubGF5b3V0Lmdyb3VuZFksXG4gICAgICAgIHI6IDEuMiArIE1hdGgucmFuZG9tKCkgKiAyLjIsXG4gICAgICAgIHZ5OiAxOCArIE1hdGgucmFuZG9tKCkgKiAyOCxcbiAgICAgICAgdng6IC0xMCArIE1hdGgucmFuZG9tKCkgKiAyMCxcbiAgICAgICAgYWxwaGE6IDAuNCArIE1hdGgucmFuZG9tKCkgKiAwLjUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmZsb3dQYXJ0aWNsZXMgPSBbXTtcbiAgICBmb3IgKGxldCBiID0gMDsgYiA8IDQ7IGIrKykge1xuICAgICAgZm9yIChsZXQgayA9IDA7IGsgPCA1OyBrKyspIHtcbiAgICAgICAgdGhpcy5mbG93UGFydGljbGVzLnB1c2goeyB0OiBrIC8gNSwgc3BlZWQ6IDAuMzIsIGJyYW5jaDogYiwgaG90OiB0cnVlIH0pO1xuICAgICAgICB0aGlzLmZsb3dQYXJ0aWNsZXMucHVzaCh7IHQ6IChrICsgMC41KSAvIDUsIHNwZWVkOiAwLjI4LCBicmFuY2g6IGIsIGhvdDogZmFsc2UgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAobGV0IGsgPSAwOyBrIDwgMTQ7IGsrKykge1xuICAgICAgdGhpcy5mbG93UGFydGljbGVzLnB1c2goeyB0OiBrIC8gMTQsIHNwZWVkOiAwLjIyLCBicmFuY2g6IC0xLCBob3Q6IGZhbHNlIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gU2t5IGZpbGxzIGFib3ZlLWdyb3VuZCBzZWN0aW9uIChzbGlnaHRseSBvdmVyc2NhbGVkIHZlcnRpY2FsbHkgdG8gaGlkZSBhbnkgZWRnZSBib3JkZXIpXG4gICAgY29uc3Qgc2t5SCA9IEwuZ3JvdW5kWSArIDI2O1xuICAgIHRoaXMuc2t5SW1hZ2Uuc2V0UG9zaXRpb24oTC53IC8gMiwgc2t5SCAvIDIgLSA0KTtcbiAgICBjb25zdCBza3lTY2FsZSA9IE1hdGgubWF4KEwudyAvIDIwNDgsIChza3lIICsgMTYpIC8gMTAyNCk7XG4gICAgdGhpcy5za3lJbWFnZS5zZXRTY2FsZShza3lTY2FsZSk7XG5cbiAgICAvLyBVbmRlcmdyb3VuZCByb2NrIHN0cmF0YSBUaWxlU3ByaXRlXG4gICAgdGhpcy5yb2NrVGlsZS5zZXRQb3NpdGlvbigwLCBMLmdyb3VuZFkpO1xuICAgIHRoaXMucm9ja1RpbGUuc2V0U2l6ZShMLncsIEwuaCAtIEwuZ3JvdW5kWSk7XG4gICAgdGhpcy5yb2NrVGlsZS5zZXRUaWxlU2NhbGUoMC41NSwgMC41NSk7XG5cbiAgICAvLyBXaW5kIHR1cmJpbmUgYXQgZmFyIGxlZnQgb2Ygc25vd2JhbmtcbiAgICBjb25zdCB0dXJiaW5lU2NhbGUgPSBNYXRoLm1pbigwLjQyLCAoTC5ncm91bmRZIC0gTC50b3BIdWRIKSAvIDM2MCk7XG4gICAgdGhpcy53aW5kVHVyYmluZS5zZXRQb3NpdGlvbihNYXRoLm1heCg0OCwgTC53ICogMC4wNzUpLCBMLmdyb3VuZFkgKyA2KS5zZXRTY2FsZSh0dXJiaW5lU2NhbGUpO1xuXG4gICAgLy8gSGVhdCBwdW1wIGh1YiBjZW50ZXJlZCBpbiB1bmRlcmdyb3VuZCBzY2hlbWF0aWNcbiAgICBjb25zdCBodWJQb3MgPSB0aGlzLmdyaWRUb1NjcmVlbig1LjUsIDIuMCk7XG4gICAgY29uc3QgaHViU2NhbGUgPSBNYXRoLm1pbigwLjI4LCAoTC5jZWxsSCAqIDEuNjUpIC8gMjU2KTtcbiAgICB0aGlzLmh1YlNwcml0ZS5zZXRQb3NpdGlvbihodWJQb3MueCwgaHViUG9zLnkpLnNldFNjYWxlKGh1YlNjYWxlKTtcblxuICAgIC8vIENvdHRhZ2VzIGFsb25nIHRoZSBzbm93YmFuayBhbGlnbmVkIGRpcmVjdGx5IGFib3ZlIHJpc2VyIGNvbHVtbnMgWzIsIDQsIDcsIDldXG4gICAgY29uc3QgY290dGFnZUNvbHMgPSBbMiwgNCwgNywgOV07XG4gICAgY29uc3QgY290dGFnZVNjYWxlID0gTWF0aC5taW4oMC4zMiwgKEwuZ3JvdW5kWSAtIEwudG9wSHVkSCkgLyAzNDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zaW0uY290dGFnZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy5ncmlkVG9TY3JlZW4oY290dGFnZUNvbHNbaV0sIDApLng7XG4gICAgICBjb25zdCBjeSA9IEwuZ3JvdW5kWSArIDg7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLmNvdHRhZ2VWaXN1YWxzW2ldO1xuICAgICAgdmlzLnNwcml0ZS5zZXRQb3NpdGlvbihjeCwgY3kpLnNldFNjYWxlKGNvdHRhZ2VTY2FsZSk7XG4gICAgICB2aXMuZ2xvdy5zZXRQb3NpdGlvbihjeCwgY3kgLSAzNCAqIChjb3R0YWdlU2NhbGUgLyAwLjI4KSkuc2V0UmFkaXVzKDQ0ICogKGNvdHRhZ2VTY2FsZSAvIDAuMjgpKTtcbiAgICAgIGNvbnN0IGJhZGdlWSA9IE1hdGgubWF4KEwudG9wSHVkSCArIDE1LCBjeSAtIDExMiAqIChjb3R0YWdlU2NhbGUgLyAwLjMwKSk7XG4gICAgICB2aXMudGVtcFRleHQuc2V0UG9zaXRpb24oY3gsIGJhZGdlWSk7XG5cbiAgICAgIC8vIFBsYWNlIHZhbHZlIGp1c3QgYmVsb3cgZ3JvdW5kIHN1cmZhY2Ugb24gdGhlIGNvdHRhZ2UncyByaXNlciBwaXBlXG4gICAgICBjb25zdCB2YWx2ZVkgPSBMLnVnVG9wICsgTC5jZWxsSCAqIDAuMjI7XG4gICAgICB2aXMudmFsdmVDb250YWluZXIuc2V0UG9zaXRpb24oY3gsIHZhbHZlWSk7XG4gICAgfVxuXG4gICAgLy8gUGlwZSBqb2ludHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2ltLmpvaW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgaiA9IHRoaXMuc2ltLmpvaW50c1tpXTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ3JpZFRvU2NyZWVuKGouY29sLCBqLnJvdyk7XG4gICAgICB0aGlzLmpvaW50VmlzdWFsc1tpXS5jb250YWluZXIuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICB9XG5cbiAgICAvLyBCb3Qgc3ByaXRlIHNjYWxlXG4gICAgY29uc3QgYm90U2NhbGUgPSBNYXRoLm1pbigwLjI2LCAoTC5jZWxsSCAqIDAuOTIpIC8gMjU2KTtcbiAgICB0aGlzLmJvdFNwcml0ZS5zZXRTY2FsZShib3RTY2FsZSk7XG5cbiAgICAvLyBQb3NpdGlvbiB0b3AgSFVEIHRleHQgZWxlbWVudHMgY2xlYW5seVxuICAgIGNvbnN0IHBhZFggPSBMLmlzQ29tcGFjdCA/IDEyIDogMTg7XG4gICAgY29uc3Qgcm93MVkgPSAxODtcbiAgICBjb25zdCByb3cyWSA9IEwuaXNDb21wYWN0ID8gMzggOiA0MjtcblxuICAgIHRoaXMuZGF5VGV4dC5zZXRQb3NpdGlvbihwYWRYLCByb3cxWSkuc2V0Rm9udFNpemUoTC5pc0NvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgIHRoaXMuYXZnVGVtcFRleHQuc2V0UG9zaXRpb24ocGFkWCwgcm93MlkpLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRQb3NpdGlvbihwYWRYICsgKEwuaXNDb21wYWN0ID8gMTMyIDogMTYyKSwgcm93MlkpLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcblxuICAgIGNvbnN0IG1pZFggPSBNYXRoLnJvdW5kKEwudyAqIDAuMzcpO1xuICAgIHRoaXMuZ3JpZFRleHQuc2V0UG9zaXRpb24obWlkWCwgcm93MVkpLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcbiAgICB0aGlzLmNvcFRleHQuc2V0UG9zaXRpb24obWlkWCArIChMLmlzQ29tcGFjdCA/IDE3NSA6IDIyNSksIHJvdzFZKS5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG5cbiAgICBjb25zdCByaWdodFpvbmVYID0gTC53IC0gKEwuaXNDb21wYWN0ID8gMTcwIDogMjEwKTtcbiAgICB0aGlzLndlYXJUZXh0LnNldFBvc2l0aW9uKHJpZ2h0Wm9uZVgsIHJvdzFZKS5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG4gICAgdGhpcy5idG5NdXRlLnNldFBvc2l0aW9uKEwudyAtIDMyLCBMLnRvcEh1ZEggLyAyKTtcblxuICAgIHRoaXMuYmFubmVyVGV4dC5zZXRQb3NpdGlvbihMLncgLyAyLCBMLnRvcEh1ZEggKyAyMCk7XG5cbiAgICAvLyBQb3NpdGlvbiBib3R0b20gZG9jayBjb250cm9sc1xuICAgIGNvbnN0IGRvY2tZID0gTC5oIC0gTC5ib3R0b21Eb2NrSCAvIDI7XG4gICAgY29uc3QgbGVmdERvY2sgPSBMLmlzQ29tcGFjdCA/IDM2IDogNDQ7XG4gICAgdGhpcy5idG5GbG93TWludXMuc2V0UG9zaXRpb24obGVmdERvY2ssIGRvY2tZKTtcbiAgICB0aGlzLmZsb3dSZWFkb3V0VGV4dC5zZXRQb3NpdGlvbihsZWZ0RG9jayArIDY2LCBkb2NrWSkuc2V0Rm9udFNpemUoTC5pc0NvbXBhY3QgPyAnMTJweCcgOiAnMTNweCcpO1xuICAgIHRoaXMuYnRuRmxvd1BsdXMuc2V0UG9zaXRpb24obGVmdERvY2sgKyAxMzIsIGRvY2tZKTtcblxuICAgIGNvbnN0IG9jWCA9IGxlZnREb2NrICsgKEwuaXNDb21wYWN0ID8gMjQ4IDogMjY1KTtcbiAgICB0aGlzLmJ0bk92ZXJjbG9jay5zZXRQb3NpdGlvbihvY1gsIGRvY2tZKTtcblxuICAgIGNvbnN0IHNvbmFyWCA9IG9jWCArIChMLmlzQ29tcGFjdCA/IDE2OCA6IDE3Nik7XG4gICAgdGhpcy5idG5Tb25hci5zZXRQb3NpdGlvbihzb25hclgsIGRvY2tZKTtcblxuICAgIHRoaXMuaGludFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihMLncgLSAxNiwgZG9ja1kpXG4gICAgICAuc2V0VmlzaWJsZShMLncgPj0gOTYwKTtcblxuICAgIC8vIFJlZnJlc2ggb3ZlcmxheSBpZiB2aXNpYmxlXG4gICAgaWYgKHRoaXMub3ZlcmxheUNvbnRhaW5lci52aXNpYmxlICYmIHRoaXMuc2ltLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNob3dPdmVybGF5Rm9yU3RhdGUodGhpcy5zaW0uc2NyZWVuKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICB0aGlzLnN0ZXBGcmFtZShkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcEZyYW1lKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gR2F0aGVyIGtleWJvYXJkICsgZ2FtZXBhZCBtb3ZlbWVudCBpbnB1dFxuICAgIGxldCBpeCA9IDA7XG4gICAgbGV0IGl5ID0gMDtcbiAgICBpZiAodGhpcy5zaW0uc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMubGVmdC5pc0Rvd24gfHwgdGhpcy53YXNkLkEuaXNEb3duKSBpeCAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5yaWdodC5pc0Rvd24gfHwgdGhpcy53YXNkLkQuaXNEb3duKSBpeCArPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy51cC5pc0Rvd24gfHwgdGhpcy53YXNkLlcuaXNEb3duKSBpeSAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5kb3duLmlzRG93biB8fCB0aGlzLndhc2QuUy5pc0Rvd24pIGl5ICs9IDE7XG5cbiAgICAgIC8vIE9wdGlvbmFsIGhhcmR3YXJlIGdhbWVwYWQgcG9sbGluZ1xuICAgICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgICBpZiAocGFkcykge1xuICAgICAgICBmb3IgKGNvbnN0IHAgb2YgcGFkcykge1xuICAgICAgICAgIGlmICghcCkgY29udGludWU7XG4gICAgICAgICAgaWYgKE1hdGguYWJzKHAuYXhlc1swXSA/PyAwKSA+IDAuMikgaXggKz0gcC5heGVzWzBdO1xuICAgICAgICAgIGlmIChNYXRoLmFicyhwLmF4ZXNbMV0gPz8gMCkgPiAwLjIpIGl5ICs9IHAuYXhlc1sxXTtcbiAgICAgICAgICBpZiAocC5idXR0b25zWzBdPy5wcmVzc2VkKSB0aGlzLmhhbmRsZVNvbmFyVHJpZ2dlcigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZXZlbnRzID0gdGhpcy5zaW0uc3RlcChkdCwgaXgsIGl5KTtcbiAgICB0aGlzLnByb2Nlc3NTaW1FdmVudHMoZXZlbnRzKTtcblxuICAgIHRoaXMuYXVkaW8udXBkYXRlUHVtcEh1bSh0aGlzLnNpbS5zY3JlZW4gPT09ICdwbGF5aW5nJywgdGhpcy5zaW0ucHVtcEZsb3csIHRoaXMuc2ltLm92ZXJjbG9jayk7XG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuICAgIHRoaXMucmVuZGVyV29ybGQoKTtcbiAgICB0aGlzLnJlbmRlckh1ZCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwcm9jZXNzU2ltRXZlbnRzKGV2ZW50czogU2ltRXZlbnRbXSk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZXYgb2YgZXZlbnRzKSB7XG4gICAgICBpZiAoZXYudHlwZSA9PT0gJ3RyZW1vcicpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCd0cmVtb3InKTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoNDIwLCAwLjAwOCk7XG4gICAgICAgIGlmIChldi5tZXNzYWdlKSB0aGlzLnNob3dCYW5uZXIoZXYubWVzc2FnZSwgMy41KTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ3J1cHR1cmUnKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgndHJlbW9yJyk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnYWxlcnQnKTtcbiAgICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoNjAwLCAwLjAxNCk7XG4gICAgICAgIGlmIChldi5tZXNzYWdlKSB0aGlzLnNob3dCYW5uZXIoZXYubWVzc2FnZSwgNC4wKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ3JlcGFpcicpIHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdyZXBhaXInKTtcbiAgICAgICAgaWYgKGV2Lm1lc3NhZ2UpIHRoaXMuc2hvd0Jhbm5lcihldi5tZXNzYWdlLCAyLjIpO1xuICAgICAgfSBlbHNlIGlmIChldi50eXBlID09PSAnY29sZF9zbmFwJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2FsZXJ0Jyk7XG4gICAgICAgIGlmIChldi5tZXNzYWdlKSB0aGlzLnNob3dCYW5uZXIoZXYubWVzc2FnZSwgMy42KTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ2FsZXJ0Jykge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2FsZXJ0Jyk7XG4gICAgICAgIGlmIChldi5tZXNzYWdlKSB0aGlzLnNob3dCYW5uZXIoZXYubWVzc2FnZSwgMi42KTtcbiAgICAgIH0gZWxzZSBpZiAoZXYudHlwZSA9PT0gJ2RheV9hZHZhbmNlJykge1xuICAgICAgICBpZiAoZXYubWVzc2FnZSkgdGhpcy5zaG93QmFubmVyKGV2Lm1lc3NhZ2UsIDIuNSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LnR5cGUgPT09ICd2aWN0b3J5JyB8fCBldi50eXBlID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIGNvbnN0IGZpbmFsU2NvcmUgPSBNYXRoLnJvdW5kKHRoaXMuc2ltLnNjb3JlKTtcbiAgICAgICAgaWYgKGZpbmFsU2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgICAgIHRoaXMuYmVzdFNjb3JlID0gZmluYWxTY29yZTtcbiAgICAgICAgICBzYXZlRGF0YSh7IGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSB9KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoZXYudHlwZSA9PT0gJ3ZpY3RvcnknID8gJ3JlcGFpcicgOiAnYWxlcnQnKTtcbiAgICAgICAgdGhpcy5zaG93T3ZlcmxheUZvclN0YXRlKGV2LnR5cGUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGFydGljbGVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3Qgd2luZE11bHQgPSB0aGlzLnNpbS5jb2xkU25hcEFjdGl2ZSA/IDIuNCA6IDEuMDtcblxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNub3dmbGFrZXMpIHtcbiAgICAgIHMueSArPSBzLnZ5ICogd2luZE11bHQgKiBkdDtcbiAgICAgIHMueCArPSAocy52eCAqIHdpbmRNdWx0ICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDEuNSArIHMueSAqIDAuMDIpICogMTQpICogZHQ7XG4gICAgICBpZiAocy55ID4gTC5ncm91bmRZICsgNCkge1xuICAgICAgICBzLnkgPSBMLnRvcEh1ZEg7XG4gICAgICAgIHMueCA9IE1hdGgucmFuZG9tKCkgKiBMLnc7XG4gICAgICB9XG4gICAgICBpZiAocy54IDwgMCkgcy54ICs9IEwudztcbiAgICAgIGlmIChzLnggPiBMLncpIHMueCAtPSBMLnc7XG4gICAgfVxuXG4gICAgLy8gRmxvdyBwYXJ0aWNsZXMgc3BlZWQgc2NhbGVzIHdpdGggcHVtcCBmbG93ICsgb3ZlcmNsb2NrXG4gICAgY29uc3QgZmxvd011bHQgPSAodGhpcy5zaW0ucHVtcEZsb3cgKyAodGhpcy5zaW0ub3ZlcmNsb2NrID8gMC41NSA6IDApKSAqICh0aGlzLnNpbS5yZWdpbWUgPT09ICdsYXRlbnQnID8gMS4xNSA6IDAuNTUpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmZsb3dQYXJ0aWNsZXMpIHtcbiAgICAgIHAudCA9IChwLnQgKyBwLnNwZWVkICogZmxvd011bHQgKiBkdCkgJSAxO1xuICAgIH1cblxuICAgIC8vIENvenkgY2hpbW5leSBzbW9rZSBmcm9tIHdhcm0gY290dGFnZXNcbiAgICB0aGlzLnNtb2tlVGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuc21va2VUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnNtb2tlVGltZXIgPSAwLjI4O1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNpbS5jb3R0YWdlcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBjID0gdGhpcy5zaW0uY290dGFnZXNbaV07XG4gICAgICAgIGlmIChjLnRlbXBDID49IDE2KSB7XG4gICAgICAgICAgY29uc3QgdmlzID0gdGhpcy5jb3R0YWdlVmlzdWFsc1tpXTtcbiAgICAgICAgICB0aGlzLnNtb2tlUHVmZnMucHVzaCh7XG4gICAgICAgICAgICB4OiB2aXMuc3ByaXRlLnggKyAyMixcbiAgICAgICAgICAgIHk6IHZpcy5zcHJpdGUueSAtIDY4LFxuICAgICAgICAgICAgcjogNCArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICAgICAgYWxwaGE6IDAuNDUsXG4gICAgICAgICAgICB2eTogLTE2IC0gTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSB0aGlzLnNtb2tlUHVmZnMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHB1ZmYgPSB0aGlzLnNtb2tlUHVmZnNbaV07XG4gICAgICBwdWZmLnkgKz0gcHVmZi52eSAqIGR0O1xuICAgICAgcHVmZi54ICs9ICg4ICsgKHRoaXMuc2ltLmNvbGRTbmFwQWN0aXZlID8gMTggOiAwKSkgKiBkdDtcbiAgICAgIHB1ZmYuciArPSA1ICogZHQ7XG4gICAgICBwdWZmLmFscGhhIC09IDAuMjQgKiBkdDtcbiAgICAgIGlmIChwdWZmLmFscGhhIDw9IDApIHRoaXMuc21va2VQdWZmcy5zcGxpY2UoaSwgMSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYmFubmVyVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmJhbm5lclRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuYmFubmVyVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmJhbm5lclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJXb3JsZCgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgaXNMYXRlbnQgPSB0aGlzLnNpbS5yZWdpbWUgPT09ICdsYXRlbnQnO1xuXG4gICAgLy8gMS4gU25vd2Jhbmsgc3VyZmFjZSBsaW5lICYgZGVlcCBiZWRyb2NrIGdlb3RoZXJtYWwgZ2xvd1xuICAgIHRoaXMud29ybGRCZ0dmeC5jbGVhcigpO1xuICAgIC8vIERlZXAgd2FybSBnZW90aGVybWFsIGhlYXQgYXVyYSBhdCBib3R0b20gb2YgdW5kZXJncm91bmRcbiAgICB0aGlzLndvcmxkQmdHZnguZmlsbEdyYWRpZW50U3R5bGUoMHgwYjE1MjIsIDB4MGIxNTIyLCAweDZiMjIxNCwgMHg2YjIyMTQsIDAuMDUsIDAuMDUsIDAuNTUsIDAuNTUpO1xuICAgIHRoaXMud29ybGRCZ0dmeC5maWxsUmVjdCgwLCBMLnVnVG9wICsgTC5jZWxsSCAqIDIuNSwgTC53LCBMLmggLSAoTC51Z1RvcCArIEwuY2VsbEggKiAyLjUpKTtcblxuICAgIC8vIFNub3diYW5rIGNydXN0IHNlcGFyYXRpbmcgc2t5ICYgcm9jayBzdHJhdGFcbiAgICB0aGlzLndvcmxkQmdHZnguZmlsbFN0eWxlKDB4ZGNlZWZmLCAxKTtcbiAgICB0aGlzLndvcmxkQmdHZnguZmlsbFJlY3QoMCwgTC5ncm91bmRZIC0gNCwgTC53LCAxMik7XG4gICAgdGhpcy53b3JsZEJnR2Z4LmZpbGxTdHlsZSgweDhlYjhkOSwgMSk7XG4gICAgdGhpcy53b3JsZEJnR2Z4LmZpbGxSZWN0KDAsIEwuZ3JvdW5kWSArIDcsIEwudywgNik7XG4gICAgdGhpcy53b3JsZEJnR2Z4LmZpbGxTdHlsZSgweDFiMmIzZCwgMSk7XG4gICAgdGhpcy53b3JsZEJnR2Z4LmZpbGxSZWN0KDAsIEwuZ3JvdW5kWSArIDEzLCBMLncsIDQpO1xuXG4gICAgLy8gRHJhdyByb2NrIHN0cmF0YSBkZW5zaXR5IHBvY2tldHMgKHN1YnRsZSBub3JtYWxseSwgYnJpZ2h0bHkgcmV2ZWFsZWQgYnkgU29uYXIhKVxuICAgIGNvbnN0IHNvbmFyVmlzID0gTWF0aC5taW4oMSwgdGhpcy5zaW0ucm9ib3Quc29uYXJSZXZlYWxUaW1lciAvIDIuMCk7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1JPV1M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX0NPTFM7IGMrKykge1xuICAgICAgICBpZiAodGhpcy5zaW0ucm9ja0dyaWRbcl1bY10gPT09ICdncmFuaXRlJykge1xuICAgICAgICAgIGNvbnN0IGN4ID0gTC51Z0xlZnQgKyBjICogTC5jZWxsVztcbiAgICAgICAgICBjb25zdCBjeSA9IEwudWdUb3AgKyByICogTC5jZWxsSDtcbiAgICAgICAgICBjb25zdCBhbHBoYSA9IDAuMTYgKyBzb25hclZpcyAqIDAuNDI7XG4gICAgICAgICAgdGhpcy53b3JsZEJnR2Z4LmZpbGxTdHlsZShzb25hclZpcyA+IDAuMDUgPyAweDNiNGQ2MyA6IDB4MTYyMDJjLCBhbHBoYSk7XG4gICAgICAgICAgdGhpcy53b3JsZEJnR2Z4LmZpbGxSb3VuZGVkUmVjdChjeCArIDQsIGN5ICsgNCwgTC5jZWxsVyAtIDgsIEwuY2VsbEggLSA4LCA4KTtcbiAgICAgICAgICBpZiAoc29uYXJWaXMgPiAwLjA1KSB7XG4gICAgICAgICAgICB0aGlzLndvcmxkQmdHZngubGluZVN0eWxlKDEuNSwgMHg2N2I3ZDEsIHNvbmFyVmlzICogMC43KTtcbiAgICAgICAgICAgIHRoaXMud29ybGRCZ0dmeC5zdHJva2VSb3VuZGVkUmVjdChjeCArIDQsIGN5ICsgNCwgTC5jZWxsVyAtIDgsIEwuY2VsbEggLSA4LCA4KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBHZW90aGVybWFsIFBpcGUgTmV0d29yayAoR2xvd2luZyBSZWQgSG90IFN1cHBseSArIEJsdWUgQ29sZCBFdmFwb3JhdG9yIFJldHVybilcbiAgICB0aGlzLnBpcGVHZnguY2xlYXIoKTtcbiAgICBjb25zdCBodWJQb3MgPSB0aGlzLmdyaWRUb1NjcmVlbig1LjUsIDIuMCk7XG4gICAgY29uc3QgZXZhcFkxID0gdGhpcy5ncmlkVG9TY3JlZW4oMiwgMykueTtcbiAgICBjb25zdCBldmFwWTIgPSB0aGlzLmdyaWRUb1NjcmVlbigyLCA0KS55O1xuICAgIGNvbnN0IGV2YXBMZWZ0WCA9IHRoaXMuZ3JpZFRvU2NyZWVuKDIsIDMpLng7XG4gICAgY29uc3QgZXZhcFJpZ2h0WCA9IHRoaXMuZ3JpZFRvU2NyZWVuKDksIDMpLng7XG4gICAgY29uc3QgbWFuaWZvbGRZID0gdGhpcy5ncmlkVG9TY3JlZW4oMiwgMC41NSkueTtcblxuICAgIGNvbnN0IGhvdENvbG9yID0gaXNMYXRlbnQgPyAweGZmNWEzNiA6IDB4Yzk2ODQ4O1xuICAgIGNvbnN0IGhvdEdsb3cgPSBpc0xhdGVudCA/IDB4ZmY4YzQyIDogMHg4ZjRlMzk7XG4gICAgY29uc3QgY29sZENvbG9yID0gaXNMYXRlbnQgPyAweDI5YzVmNiA6IDB4NDU3YjlkO1xuICAgIGNvbnN0IGNvbGRHbG93ID0gaXNMYXRlbnQgPyAweDcwZTRmZiA6IDB4Mzk2MjdkO1xuXG4gICAgY29uc3QgZHJhd0dsb3dpbmdQaXBlID0gKHgxOiBudW1iZXIsIHkxOiBudW1iZXIsIHgyOiBudW1iZXIsIHkyOiBudW1iZXIsIGNvcmU6IG51bWJlciwgZ2xvdzogbnVtYmVyKSA9PiB7XG4gICAgICB0aGlzLnBpcGVHZngubGluZVN0eWxlKDEyLCBnbG93LCAwLjI2KTtcbiAgICAgIHRoaXMucGlwZUdmeC5saW5lQmV0d2Vlbih4MSwgeTEsIHgyLCB5Mik7XG4gICAgICB0aGlzLnBpcGVHZngubGluZVN0eWxlKDYsIGNvcmUsIDAuOTUpO1xuICAgICAgdGhpcy5waXBlR2Z4LmxpbmVCZXR3ZWVuKHgxLCB5MSwgeDIsIHkyKTtcbiAgICAgIHRoaXMucGlwZUdmeC5saW5lU3R5bGUoMiwgMHhmZmZmZmYsIDAuMzUpO1xuICAgICAgdGhpcy5waXBlR2Z4LmxpbmVCZXR3ZWVuKHgxLCB5MSwgeDIsIHkyKTtcbiAgICB9O1xuXG4gICAgLy8gRGVlcCBzZXJwZW50aW5lIGdlb3RoZXJtYWwgZXZhcG9yYXRvciBsb29wIChDb2xkIEJsdWUgLT4gYWJzb3JicyBsYXRlbnQgaGVhdCAtPiBXYXJtIFZhcG9yKVxuICAgIGRyYXdHbG93aW5nUGlwZShodWJQb3MueCAtIDI0LCBodWJQb3MueSArIDEyLCBodWJQb3MueCAtIDI0LCBldmFwWTEsIGNvbGRDb2xvciwgY29sZEdsb3cpO1xuICAgIGRyYXdHbG93aW5nUGlwZShldmFwTGVmdFgsIGV2YXBZMSwgZXZhcFJpZ2h0WCwgZXZhcFkxLCBjb2xkQ29sb3IsIGNvbGRHbG93KTtcbiAgICBkcmF3R2xvd2luZ1BpcGUoZXZhcExlZnRYLCBldmFwWTEsIGV2YXBMZWZ0WCwgZXZhcFkyLCAweDdmNmNmZiwgMHg5YjhjZmYpO1xuICAgIGRyYXdHbG93aW5nUGlwZShldmFwUmlnaHRYLCBldmFwWTEsIGV2YXBSaWdodFgsIGV2YXBZMiwgMHg3ZjZjZmYsIDB4OWI4Y2ZmKTtcbiAgICBkcmF3R2xvd2luZ1BpcGUoZXZhcExlZnRYLCBldmFwWTIsIGV2YXBSaWdodFgsIGV2YXBZMiwgMHhkNjVhN2IsIDB4ZmY3NThmKTtcbiAgICBkcmF3R2xvd2luZ1BpcGUoaHViUG9zLnggKyAyNCwgZXZhcFkyLCBodWJQb3MueCArIDI0LCBodWJQb3MueSArIDEyLCBob3RDb2xvciwgaG90R2xvdyk7XG5cbiAgICAvLyBVcHBlciBkaXN0cmlidXRpb24gbWFuaWZvbGRcbiAgICBjb25zdCBjb3R0YWdlQ29scyA9IFsyLCA0LCA3LCA5XTtcbiAgICBjb25zdCBjMHggPSB0aGlzLmdyaWRUb1NjcmVlbihjb3R0YWdlQ29sc1swXSwgMCkueDtcbiAgICBjb25zdCBjM3ggPSB0aGlzLmdyaWRUb1NjcmVlbihjb3R0YWdlQ29sc1szXSwgMCkueDtcbiAgICBkcmF3R2xvd2luZ1BpcGUoaHViUG9zLngsIGh1YlBvcy55IC0gMTQsIGh1YlBvcy54LCBtYW5pZm9sZFksIGhvdENvbG9yLCBob3RHbG93KTtcbiAgICBkcmF3R2xvd2luZ1BpcGUoYzB4LCBtYW5pZm9sZFksIGMzeCwgbWFuaWZvbGRZLCBob3RDb2xvciwgaG90R2xvdyk7XG5cbiAgICAvLyA0IENvdHRhZ2UgdmVydGljYWwgY29uZGVuc2VyIGxvb3BzIChSZWQgc3VwcGx5IHVwLCBCbHVlIHJldHVybiBkb3duKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zaW0uY290dGFnZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy5ncmlkVG9TY3JlZW4oY290dGFnZUNvbHNbaV0sIDApLng7XG4gICAgICBkcmF3R2xvd2luZ1BpcGUoY3ggLSA1LCBtYW5pZm9sZFksIGN4IC0gNSwgTC5ncm91bmRZICsgNiwgaG90Q29sb3IsIGhvdEdsb3cpO1xuICAgICAgZHJhd0dsb3dpbmdQaXBlKGN4ICsgNSwgTC5ncm91bmRZICsgNiwgY3ggKyA1LCBtYW5pZm9sZFkgKyAxOCwgY29sZENvbG9yLCBjb2xkR2xvdyk7XG4gICAgfVxuXG4gICAgLy8gMy4gQW5pbWF0ZWQgUmVmcmlnZXJhbnQgRmxvdyBQYXJ0aWNsZXMgKERpc3RpbmN0IFBoYXNlLUNoYW5nZSB2YXBvciBidWJibGVzIHZzIFNlbnNpYmxlIGRvdHMpXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMuZmxvd1BhcnRpY2xlcykge1xuICAgICAgaWYgKHAuYnJhbmNoID09PSAtMSkge1xuICAgICAgICAvLyBFdmFwb3JhdG9yIHNlcnBlbnRpbmUgZmxvd1xuICAgICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguTGluZWFyKGV2YXBMZWZ0WCwgZXZhcFJpZ2h0WCwgcC50KTtcbiAgICAgICAgY29uc3QgeSA9IHAudCA8IDAuNSA/IGV2YXBZMSA6IGV2YXBZMjtcbiAgICAgICAgY29uc3QgY29sID0gcC50IDwgMC40NSA/IDB4OGJlZWZmIDogcC50IDwgMC43ID8gMHhkMjliZmYgOiAweGZmOWY1YTtcbiAgICAgICAgY29uc3QgcmFkID0gaXNMYXRlbnQgPyA0LjIgOiAyLjY7XG4gICAgICAgIHRoaXMucGlwZUdmeC5maWxsU3R5bGUoY29sLCBpc0xhdGVudCA/IDAuOTUgOiAwLjU1KTtcbiAgICAgICAgdGhpcy5waXBlR2Z4LmZpbGxDaXJjbGUoeCwgeSwgcmFkKTtcbiAgICAgICAgaWYgKGlzTGF0ZW50KSB7XG4gICAgICAgICAgdGhpcy5waXBlR2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZmZmZmZmLCAwLjcpO1xuICAgICAgICAgIHRoaXMucGlwZUdmeC5zdHJva2VDaXJjbGUoeCwgeSwgcmFkICsgMS41KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgY3ggPSB0aGlzLmdyaWRUb1NjcmVlbihjb3R0YWdlQ29sc1twLmJyYW5jaF0sIDApLng7XG4gICAgICAgIGNvbnN0IHkgPSBwLmhvdFxuICAgICAgICAgID8gUGhhc2VyLk1hdGguTGluZWFyKG1hbmlmb2xkWSwgTC5ncm91bmRZICsgOCwgcC50KVxuICAgICAgICAgIDogUGhhc2VyLk1hdGguTGluZWFyKEwuZ3JvdW5kWSArIDgsIG1hbmlmb2xkWSArIDE0LCBwLnQpO1xuICAgICAgICBjb25zdCB4ID0gcC5ob3QgPyBjeCAtIDUgOiBjeCArIDU7XG4gICAgICAgIGNvbnN0IGNvbCA9IHAuaG90ID8gMHhmZmQxNjYgOiAweDdjZThmZjtcbiAgICAgICAgY29uc3QgcmFkID0gaXNMYXRlbnQgPyAocC5ob3QgPyA0LjQgOiAzLjQpIDogMi4yO1xuICAgICAgICB0aGlzLnBpcGVHZnguZmlsbFN0eWxlKGNvbCwgaXNMYXRlbnQgPyAwLjkyIDogMC41KTtcbiAgICAgICAgdGhpcy5waXBlR2Z4LmZpbGxDaXJjbGUoeCwgeSwgcmFkKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0LiBVcGRhdGUgQ290dGFnZXMgKFdhcm0gQW1iZXIgZnJhbWUgMCB2cyBDb2xkIEZyb3N0ZWQgZnJhbWUgMSArIFRlbXAgYmFkZ2VzICsgVmFsdmVzKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zaW0uY290dGFnZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnNpbS5jb3R0YWdlc1tpXTtcbiAgICAgIGNvbnN0IHZpcyA9IHRoaXMuY290dGFnZVZpc3VhbHNbaV07XG4gICAgICBjb25zdCBpc0NvbGQgPSBjLnRlbXBDIDwgMTQuMDtcbiAgICAgIHZpcy5zcHJpdGUuc2V0RnJhbWUoaXNDb2xkID8gMSA6IDApO1xuXG4gICAgICBjb25zdCB3YXJtdGggPSBQaGFzZXIuTWF0aC5DbGFtcCgoYy50ZW1wQyAtIDEyKSAvIDEwLCAwLCAxKTtcbiAgICAgIHZpcy5nbG93LnNldEZpbGxTdHlsZShpc0NvbGQgPyAweDYyYzVmZiA6IDB4ZmZhYTMzLCBpc0NvbGQgPyAwLjA3IDogMC4wNSArIHdhcm10aCAqIDAuMDgpO1xuXG4gICAgICAvLyBUZW1wIGJhZGdlXG4gICAgICBjb25zdCB0eCA9IHZpcy50ZW1wVGV4dC54O1xuICAgICAgY29uc3QgdHkgPSB2aXMudGVtcFRleHQueTtcbiAgICAgIHZpcy50ZW1wQmcuY2xlYXIoKTtcbiAgICAgIGNvbnN0IGJhZGdlQ29sb3IgPSBjLnRlbXBDID49IDE4ID8gMHgxZDRkM2UgOiBjLnRlbXBDID49IDEyID8gMHg2ZTRmMWQgOiAweDdhMWMyNDtcbiAgICAgIGNvbnN0IGJvcmRlckNvbG9yID0gYy50ZW1wQyA+PSAxOCA/IDB4NmVmM2E1IDogYy50ZW1wQyA+PSAxMiA/IDB4ZmZjZjU2IDogMHhmZjZiNmI7XG4gICAgICB2aXMudGVtcEJnLmZpbGxTdHlsZShiYWRnZUNvbG9yLCAwLjkyKTtcbiAgICAgIHZpcy50ZW1wQmcuZmlsbFJvdW5kZWRSZWN0KHR4IC0gMzQsIHR5IC0gMTEsIDY4LCAyMiwgNyk7XG4gICAgICB2aXMudGVtcEJnLmxpbmVTdHlsZSgxLjUsIGJvcmRlckNvbG9yLCAwLjk1KTtcbiAgICAgIHZpcy50ZW1wQmcuc3Ryb2tlUm91bmRlZFJlY3QodHggLSAzNCwgdHkgLSAxMSwgNjgsIDIyLCA3KTtcbiAgICAgIHZpcy50ZW1wVGV4dC5zZXRUZXh0KGAke2MudGVtcEMudG9GaXhlZCgxKX1cdTAwQjBDYCk7XG5cbiAgICAgIC8vIFZhbHZlIGJhZGdlXG4gICAgICBjb25zdCB2YyA9IFZBTFZFX0NPTE9SU1tjLnZhbHZlXTtcbiAgICAgIHZpcy52YWx2ZUJnLnNldEZpbGxTdHlsZSh2Yy5maWxsLCAwLjk1KS5zZXRTdHJva2VTdHlsZSgyLjUsIHZjLnN0cm9rZSk7XG4gICAgICB2aXMudmFsdmVUZXh0LnNldFRleHQodmMubGFiZWwpO1xuICAgIH1cblxuICAgIC8vIDUuIFVwZGF0ZSBQaXBlIEpvaW50cyAmIExlYWtzXG4gICAgdGhpcy5meEdmeC5jbGVhcigpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zaW0uam9pbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBqID0gdGhpcy5zaW0uam9pbnRzW2ldO1xuICAgICAgY29uc3QganYgPSB0aGlzLmpvaW50VmlzdWFsc1tpXTtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ3JpZFRvU2NyZWVuKGouY29sLCBqLnJvdyk7XG5cbiAgICAgIGlmIChqLmxlYWtpbmcpIHtcbiAgICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogOSArIGkpO1xuICAgICAgICBqdi5yaW5nLnNldEZpbGxTdHlsZSgweGZmM2IzMCwgMC4yNSArIHB1bHNlICogMC4yNSkuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZjZiNmIsIDAuOTUpLnNldFJhZGl1cygxNiArIHB1bHNlICogNSk7XG4gICAgICAgIGp2LmNvcmUuc2V0RmlsbFN0eWxlKDB4ZmZkZjZiLCAxKTtcbiAgICAgICAganYubGFiZWwuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgICAgICAvLyBIaXNzaW5nIHJlZnJpZ2VyYW50IHN0ZWFtIHBsdW1lXG4gICAgICAgIGZvciAobGV0IGsgPSAwOyBrIDwgMzsgaysrKSB7XG4gICAgICAgICAgY29uc3QgcGhhc2UgPSAodGhpcy5hbmltVGltZSAqIDIuMiArIGsgKiAwLjMzICsgaSAqIDAuMikgJSAxO1xuICAgICAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4YjhmM2ZmLCAoMSAtIHBoYXNlKSAqIDAuNjUpO1xuICAgICAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShwb3MueCArIE1hdGguc2luKHBoYXNlICogOCArIGspICogNywgcG9zLnkgLSBwaGFzZSAqIDI2LCAzICsgcGhhc2UgKiA2KTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENsYW1waW5nIHJlcGFpciBwcm9ncmVzcyByaW5nXG4gICAgICAgIGlmIChqLnJlcGFpclByb2dyZXNzID4gMCkge1xuICAgICAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDQsIDB4NmVmM2E1LCAxKTtcbiAgICAgICAgICB0aGlzLmZ4R2Z4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIHRoaXMuZnhHZnguYXJjKFxuICAgICAgICAgICAgcG9zLngsXG4gICAgICAgICAgICBwb3MueSxcbiAgICAgICAgICAgIDI0LFxuICAgICAgICAgICAgLU1hdGguUEkgLyAyLFxuICAgICAgICAgICAgLU1hdGguUEkgLyAyICsgTWF0aC5QSSAqIDIgKiBqLnJlcGFpclByb2dyZXNzLFxuICAgICAgICAgICk7XG4gICAgICAgICAgdGhpcy5meEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGp2LnJpbmcuc2V0RmlsbFN0eWxlKDB4MWYzNjRkLCAwLjUpLnNldFN0cm9rZVN0eWxlKDIsIDB4NWRhOWU5LCAwLjYpLnNldFJhZGl1cygxMSk7XG4gICAgICAgIGp2LmNvcmUuc2V0RmlsbFN0eWxlKDB4OWJlMmZmLCAwLjg1KTtcbiAgICAgICAganYubGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNi4gVXBkYXRlIE1haW50ZW5hbmNlIFJvYm90IHBvc2l0aW9uICYgU29uYXIgdmlzdWFsc1xuICAgIGNvbnN0IGJvdFBvcyA9IHRoaXMuZ3JpZFRvU2NyZWVuKHRoaXMuc2ltLnJvYm90LmNvbCwgdGhpcy5zaW0ucm9ib3Qucm93KTtcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogNikgKiAxLjg7XG4gICAgdGhpcy5ib3RTcHJpdGUuc2V0UG9zaXRpb24oYm90UG9zLngsIGJvdFBvcy55ICsgYm9iKTtcbiAgICB0aGlzLmJvdFNwcml0ZS5zZXRGbGlwWCh0aGlzLnNpbS5yb2JvdC5mYWNpbmcgPCAwKTtcblxuICAgIC8vIENsaWNrIHRhcmdldCBtYXJrZXJcbiAgICBpZiAodGhpcy5zaW0ucm9ib3QudGFyZ2V0Q29sICE9PSBudWxsICYmIHRoaXMuc2ltLnJvYm90LnRhcmdldFJvdyAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgdHAgPSB0aGlzLmdyaWRUb1NjcmVlbih0aGlzLnNpbS5yb2JvdC50YXJnZXRDb2wsIHRoaXMuc2ltLnJvYm90LnRhcmdldFJvdyk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgyLCAweDcwZjVmZiwgMC43NSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZSh0cC54LCB0cC55LCAxMCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiA4KSAqIDIpO1xuICAgIH1cblxuICAgIC8vIEV4cGFuZGluZyBTb25hciBQaW5nIFJpbmdcbiAgICBpZiAodGhpcy5zaW0ucm9ib3Quc29uYXJXYXZlUmFkaXVzID4gMCkge1xuICAgICAgY29uc3QgclB4ID0gdGhpcy5zaW0ucm9ib3Quc29uYXJXYXZlUmFkaXVzICogTC5jZWxsVztcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHRoaXMuc2ltLnJvYm90LnNvbmFyV2F2ZVJhZGl1cyAvIDE0KTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDMuNSwgMHg0ZWYzZmYsIGFscGhhICogMC45KTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKGJvdFBvcy54LCBib3RQb3MueSwgclB4KTtcbiAgICAgIHRoaXMuZnhHZngubGluZVN0eWxlKDEuNSwgMHhjOGZmZmYsIGFscGhhICogMC41KTtcbiAgICAgIHRoaXMuZnhHZnguc3Ryb2tlQ2lyY2xlKGJvdFBvcy54LCBib3RQb3MueSwgTWF0aC5tYXgoNCwgclB4IC0gMTQpKTtcbiAgICB9XG5cbiAgICAvLyBTb25hciBPcHRpbWFsIFBhdGggVHJhaWxcbiAgICBpZiAodGhpcy5zaW0ucm9ib3Quc29uYXJQYXRoLmxlbmd0aCA+IDEgJiYgdGhpcy5zaW0ucm9ib3Quc29uYXJSZXZlYWxUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IHBhdGhBbHBoYSA9IE1hdGgubWluKDEsIHRoaXMuc2ltLnJvYm90LnNvbmFyUmV2ZWFsVGltZXIgLyAyLjApO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMywgMHg1MmZmY2IsIHBhdGhBbHBoYSAqIDAuOCk7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IHRoaXMuc2ltLnJvYm90LnNvbmFyUGF0aC5sZW5ndGggLSAxOyBrKyspIHtcbiAgICAgICAgY29uc3QgYSA9IHRoaXMuZ3JpZFRvU2NyZWVuKHRoaXMuc2ltLnJvYm90LnNvbmFyUGF0aFtrXS5jb2wsIHRoaXMuc2ltLnJvYm90LnNvbmFyUGF0aFtrXS5yb3cpO1xuICAgICAgICBjb25zdCBiID0gdGhpcy5ncmlkVG9TY3JlZW4odGhpcy5zaW0ucm9ib3Quc29uYXJQYXRoW2sgKyAxXS5jb2wsIHRoaXMuc2ltLnJvYm90LnNvbmFyUGF0aFtrICsgMV0ucm93KTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihhLngsIGEueSwgYi54LCBiLnkpO1xuICAgICAgfVxuICAgICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMuc2ltLnJvYm90LnNvbmFyUGF0aCkge1xuICAgICAgICBjb25zdCBucCA9IHRoaXMuZ3JpZFRvU2NyZWVuKG5vZGUuY29sLCBub2RlLnJvdyk7XG4gICAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4OWVmZmUwLCBwYXRoQWxwaGEgKiAwLjg1KTtcbiAgICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKG5wLngsIG5wLnksIDQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENsYW1waW5nIHdlbGRpbmcgc3BhcmtzXG4gICAgaWYgKHRoaXMuc2ltLnJvYm90LmNsYW1waW5nSm9pbnRJZCAhPT0gbnVsbCkge1xuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCA1OyBzKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gdGhpcy5hbmltVGltZSAqIDE1ICsgcyAqIDEuMjU7XG4gICAgICAgIGNvbnN0IGRpc3QgPSAxMCArICgodGhpcy5hbmltVGltZSAqIDQwICsgcyAqIDcpICUgMTYpO1xuICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGZmZTA2NiwgMC45NSk7XG4gICAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShib3RQb3MueCArIE1hdGguY29zKGFuZykgKiBkaXN0LCBib3RQb3MueSArIE1hdGguc2luKGFuZykgKiBkaXN0LCAyLjIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDcuIEZhbGxpbmcgU25vdyAmIENoaW1uZXkgU21va2VcbiAgICBmb3IgKGNvbnN0IHB1ZmYgb2YgdGhpcy5zbW9rZVB1ZmZzKSB7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGU2ZjJmZiwgcHVmZi5hbHBoYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocHVmZi54LCBwdWZmLnksIHB1ZmYucik7XG4gICAgfVxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNub3dmbGFrZXMpIHtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCBzLmFscGhhKTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbENpcmNsZShzLngsIHMueSwgcy5yKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3Qgc25hcCA9IHRoaXMuc2ltLmdldFNuYXBzaG90KCk7XG5cbiAgICB0aGlzLmh1ZEdmeC5jbGVhcigpO1xuXG4gICAgLy8gVG9wIEhVRCBiYWNraW5nIGJhclxuICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZSgweDBiMTUyNCwgMC45KTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsUmVjdCgwLCAwLCBMLncsIEwudG9wSHVkSCk7XG4gICAgdGhpcy5odWRHZngubGluZVN0eWxlKDIsIDB4MzU1NzdhLCAwLjkpO1xuICAgIHRoaXMuaHVkR2Z4LmxpbmVCZXR3ZWVuKDAsIEwudG9wSHVkSCwgTC53LCBMLnRvcEh1ZEgpO1xuXG4gICAgLy8gQm90dG9tIERvY2sgYmFja2luZyBiYXJcbiAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHgwYjE1MjQsIDAuOTIpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSZWN0KDAsIEwuaCAtIEwuYm90dG9tRG9ja0gsIEwudywgTC5ib3R0b21Eb2NrSCk7XG4gICAgdGhpcy5odWRHZngubGluZVN0eWxlKDIsIDB4MzU1NzdhLCAwLjkpO1xuICAgIHRoaXMuaHVkR2Z4LmxpbmVCZXR3ZWVuKDAsIEwuaCAtIEwuYm90dG9tRG9ja0gsIEwudywgTC5oIC0gTC5ib3R0b21Eb2NrSCk7XG5cbiAgICAvLyBUZXh0IHVwZGF0ZXNcbiAgICB0aGlzLmRheVRleHQuc2V0VGV4dChcbiAgICAgIGBEQVkgJHtzbmFwLmRheX0vJHtzbmFwLm1heERheXN9IFx1MjAyMiAke3NuYXAuYW1iaWVudFRlbXBDLnRvRml4ZWQoMCl9XHUwMEIwQyAke3NuYXAud2VhdGhlckxhYmVsfWAsXG4gICAgKTtcbiAgICB0aGlzLmRheVRleHQuc2V0Q29sb3Ioc25hcC5jb2xkU25hcEFjdGl2ZSA/ICcjN2NlN2ZmJyA6ICcjZGZmNGZmJyk7XG5cbiAgICB0aGlzLmF2Z1RlbXBUZXh0LnNldFRleHQoYFZJTExBR0UgJHtzbmFwLmF2Z0NvdHRhZ2VUZW1wQy50b0ZpeGVkKDEpfVx1MDBCMENgKTtcbiAgICB0aGlzLmF2Z1RlbXBUZXh0LnNldENvbG9yKFxuICAgICAgc25hcC5hdmdDb3R0YWdlVGVtcEMgPj0gMTggPyAnI2ZmZDU4MCcgOiBzbmFwLmF2Z0NvdHRhZ2VUZW1wQyA+PSAxMyA/ICcjZmY5ZjQzJyA6ICcjZmY2YjZiJyxcbiAgICApO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFRleHQoYFNDT1JFICR7c25hcC5zY29yZX1gKTtcblxuICAgIC8vIEVsZWN0cmljYWwgR3JpZCBMb2FkIHZzIFJlbmV3YWJsZSBDYXBhY2l0eSBCYXJcbiAgICBjb25zdCBtaWRYID0gTWF0aC5yb3VuZChMLncgKiAwLjM3KTtcbiAgICBjb25zdCBiYXJXID0gTC5pc0NvbXBhY3QgPyAxNTUgOiAyMDA7XG4gICAgY29uc3QgYmFyWSA9IEwuaXNDb21wYWN0ID8gMzQgOiAzNjtcbiAgICBjb25zdCBvdmVybG9hZCA9IHNuYXAuZ3JpZExvYWRLVyA+IHNuYXAucmVuZXdhYmxlQ2FwS1c7XG4gICAgdGhpcy5ncmlkVGV4dC5zZXRUZXh0KGBHUklEICR7c25hcC5ncmlkTG9hZEtXLnRvRml4ZWQoMSl9LyR7c25hcC5yZW5ld2FibGVDYXBLVy50b0ZpeGVkKDEpfSBrV2ApO1xuICAgIHRoaXMuZ3JpZFRleHQuc2V0Q29sb3Iob3ZlcmxvYWQgPyAnI2ZmNmI2YicgOiAnIzhjZTBmZicpO1xuXG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKDB4MTgyYTQwLCAxKTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3QobWlkWCwgYmFyWSwgYmFyVywgMTIsIDQpO1xuICAgIGNvbnN0IGxvYWRGcmFjID0gTWF0aC5taW4oMSwgc25hcC5ncmlkTG9hZEtXIC8gTWF0aC5tYXgoMSwgc25hcC5yZW5ld2FibGVDYXBLVyAqIDEuMikpO1xuICAgIGNvbnN0IGNhcEZyYWMgPSBNYXRoLm1pbigxLCBzbmFwLnJlbmV3YWJsZUNhcEtXIC8gTWF0aC5tYXgoMSwgc25hcC5yZW5ld2FibGVDYXBLVyAqIDEuMikpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZShvdmVybG9hZCA/IDB4ZmY0ZDRkIDogMHgzOGQzOWYsIDEpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChtaWRYLCBiYXJZLCBNYXRoLm1heCg0LCBiYXJXICogbG9hZEZyYWMpLCAxMiwgNCk7XG4gICAgLy8gUmVuZXdhYmxlIGNhcGFjaXR5IG1hcmtlciB0aWNrXG4gICAgdGhpcy5odWRHZngubGluZVN0eWxlKDIsIDB4ZmZmM2IwLCAxKTtcbiAgICB0aGlzLmh1ZEdmeC5saW5lQmV0d2VlbihtaWRYICsgYmFyVyAqIGNhcEZyYWMsIGJhclkgLSAyLCBtaWRYICsgYmFyVyAqIGNhcEZyYWMsIGJhclkgKyAxNCk7XG5cbiAgICAvLyBDT1AgJiBQaGFzZS1DaGFuZ2UgUmVnaW1lIFJlYWRvdXRcbiAgICBjb25zdCByZWdpbWVUYWcgPSBzbmFwLnJlZ2ltZSA9PT0gJ2xhdGVudCcgPyAnTEFURU5UJyA6ICdTRU5TSUJMRSEnO1xuICAgIHRoaXMuY29wVGV4dC5zZXRUZXh0KGBDT1AgJHtzbmFwLmNvcC50b0ZpeGVkKDEpfSBcdTIwMjIgJHtyZWdpbWVUYWd9YCk7XG4gICAgdGhpcy5jb3BUZXh0LnNldENvbG9yKHNuYXAucmVnaW1lID09PSAnbGF0ZW50JyA/ICcjNmVmM2E1JyA6ICcjZmY4YzY5Jyk7XG5cbiAgICAvLyBQcmVzc3VyZSBtaW5pIGJhciB1bmRlciBDT1BcbiAgICBjb25zdCBjb3BYID0gbWlkWCArIChMLmlzQ29tcGFjdCA/IDE3NSA6IDIyNSk7XG4gICAgY29uc3QgcEJhclcgPSBMLmlzQ29tcGFjdCA/IDEyMCA6IDE1NTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHgxODJhNDAsIDEpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdChjb3BYLCBiYXJZLCBwQmFyVywgMTIsIDQpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxTdHlsZShzbmFwLnByZXNzdXJlID49IDAuNjIgPyAweDRmZDFjNSA6IDB4ZmY3YjU0LCAxKTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3QoY29wWCwgYmFyWSwgTWF0aC5tYXgoNCwgcEJhclcgKiBzbmFwLnByZXNzdXJlKSwgMTIsIDQpO1xuXG4gICAgLy8gRXF1aXBtZW50IFdlYXIgTWV0ZXJcbiAgICBjb25zdCB3ZWFyWCA9IEwudyAtIChMLmlzQ29tcGFjdCA/IDE3MCA6IDIxMCk7XG4gICAgY29uc3Qgd2VhclcgPSBMLmlzQ29tcGFjdCA/IDEwNSA6IDEzODtcbiAgICB0aGlzLndlYXJUZXh0LnNldFRleHQoYFdFQVIgJHtNYXRoLnJvdW5kKHNuYXAud2Vhcil9JWApO1xuICAgIHRoaXMud2VhclRleHQuc2V0Q29sb3Ioc25hcC53ZWFyID4gNzUgPyAnI2ZmNmI2YicgOiBzbmFwLndlYXIgPiA0NSA/ICcjZmZiODRkJyA6ICcjZmZjZjg2Jyk7XG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKDB4MTgyYTQwLCAxKTtcbiAgICB0aGlzLmh1ZEdmeC5maWxsUm91bmRlZFJlY3Qod2VhclgsIGJhclksIHdlYXJXLCAxMiwgNCk7XG4gICAgdGhpcy5odWRHZnguZmlsbFN0eWxlKHNuYXAud2VhciA+IDc1ID8gMHhmZjRkNGQgOiBzbmFwLndlYXIgPiA0NSA/IDB4ZmZhOTNhIDogMHg1YmMwYmUsIDEpO1xuICAgIHRoaXMuaHVkR2Z4LmZpbGxSb3VuZGVkUmVjdCh3ZWFyWCwgYmFyWSwgTWF0aC5tYXgoMiwgd2VhclcgKiAoc25hcC53ZWFyIC8gMTAwKSksIDEyLCA0KTtcblxuICAgIC8vIERheSBwcm9ncmVzcyB0aGluIGxpbmUgYWxvbmcgYm90dG9tIG9mIHRvcCBIVURcbiAgICBjb25zdCB0b3RhbFByb2cgPSAoKHNuYXAuZGF5IC0gMSkgKyBzbmFwLmRheVByb2dyZXNzKSAvIHNuYXAubWF4RGF5cztcbiAgICB0aGlzLmh1ZEdmeC5maWxsU3R5bGUoMHg2M2QyZmYsIDAuOSk7XG4gICAgdGhpcy5odWRHZnguZmlsbFJlY3QoMCwgTC50b3BIdWRIIC0gMywgTC53ICogdG90YWxQcm9nLCAzKTtcblxuICAgIC8vIEJhbm5lciBwbGF0ZVxuICAgIHRoaXMuYmFubmVyQmcuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5iYW5uZXJUZXh0LnZpc2libGUpIHtcbiAgICAgIGNvbnN0IGJ3ID0gTWF0aC5tYXgoMjIwLCB0aGlzLmJhbm5lclRleHQud2lkdGggKyAyOCk7XG4gICAgICB0aGlzLmJhbm5lckJnLmZpbGxTdHlsZSgweDEwMjAzMywgMC45Mik7XG4gICAgICB0aGlzLmJhbm5lckJnLmZpbGxSb3VuZGVkUmVjdChMLncgLyAyIC0gYncgLyAyLCBMLnRvcEh1ZEggKyA3LCBidywgMjYsIDgpO1xuICAgICAgdGhpcy5iYW5uZXJCZy5saW5lU3R5bGUoMS41LCAweGZmYjg0ZCwgMC45KTtcbiAgICAgIHRoaXMuYmFubmVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoTC53IC8gMiAtIGJ3IC8gMiwgTC50b3BIdWRIICsgNywgYncsIDI2LCA4KTtcbiAgICB9XG5cbiAgICAvLyBCb3R0b20gZG9jayBkeW5hbWljIGJ1dHRvbnNcbiAgICB0aGlzLmZsb3dSZWFkb3V0VGV4dC5zZXRUZXh0KGBQVU1QICR7TWF0aC5yb3VuZChzbmFwLnB1bXBGbG93ICogMTAwKX0lYCk7XG5cbiAgICB0aGlzLm92ZXJjbG9ja0JnLmNsZWFyKCk7XG4gICAgY29uc3Qgb2NGaWxsID0gc25hcC5vdmVyY2xvY2sgPyAweGI4M2IxZCA6IDB4MWEyZTQ1O1xuICAgIGNvbnN0IG9jU3Ryb2tlID0gc25hcC5vdmVyY2xvY2sgPyAweGZmYjM0NyA6IDB4NWM4NWFkO1xuICAgIHRoaXMub3ZlcmNsb2NrQmcuZmlsbFN0eWxlKG9jRmlsbCwgMC45NSk7XG4gICAgdGhpcy5vdmVyY2xvY2tCZy5maWxsUm91bmRlZFJlY3QoLTgwLCAtMjAsIDE2MCwgNDAsIDgpO1xuICAgIHRoaXMub3ZlcmNsb2NrQmcubGluZVN0eWxlKDIsIG9jU3Ryb2tlLCAxKTtcbiAgICB0aGlzLm92ZXJjbG9ja0JnLnN0cm9rZVJvdW5kZWRSZWN0KC04MCwgLTIwLCAxNjAsIDQwLCA4KTtcbiAgICB0aGlzLm92ZXJjbG9ja0xhYmVsLnNldFRleHQoc25hcC5vdmVyY2xvY2sgPyAnT1ZFUkNMT0NLOiBPTicgOiAnT1ZFUkNMT0NLOiBPRkYnKTtcblxuICAgIHRoaXMuc29uYXJCZy5jbGVhcigpO1xuICAgIGNvbnN0IHNvbmFyUmVhZHkgPSB0aGlzLnNpbS5yb2JvdC5zb25hckNvb2xkb3duIDw9IDA7XG4gICAgdGhpcy5zb25hckJnLmZpbGxTdHlsZShzb25hclJlYWR5ID8gMHgxNDUzNjkgOiAweDE4MjYzNiwgMC45NSk7XG4gICAgdGhpcy5zb25hckJnLmZpbGxSb3VuZGVkUmVjdCgtNzgsIC0yMCwgMTU2LCA0MCwgOCk7XG4gICAgdGhpcy5zb25hckJnLmxpbmVTdHlsZSgyLCBzb25hclJlYWR5ID8gMHg0ZWYzZmYgOiAweDNiNTg3MCwgMSk7XG4gICAgdGhpcy5zb25hckJnLnN0cm9rZVJvdW5kZWRSZWN0KC03OCwgLTIwLCAxNTYsIDQwLCA4KTtcbiAgICB0aGlzLnNvbmFyTGFiZWwuc2V0VGV4dChcbiAgICAgIHNvbmFyUmVhZHkgPyAnU09OQVIgW1NQQUNFXScgOiBgU09OQVIgJHt0aGlzLnNpbS5yb2JvdC5zb25hckNvb2xkb3duLnRvRml4ZWQoMSl9c2AsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3luYyA9ICgpID0+IHRoaXMuc3luY1dpbmRvd0hhbmRsZSgpO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiB0aGlzLnNpbS5zY3JlZW4sXG4gICAgICAgIHNjb3JlOiAwLFxuICAgICAgICBsaXZlczogNCxcbiAgICAgICAgZGF5OiAxLFxuICAgICAgICBjb3A6IDQuMyxcbiAgICAgICAgcmVnaW1lOiAnbGF0ZW50JyxcbiAgICAgICAgYXZnVGVtcEM6IDIwLjcsXG4gICAgICAgIGdyaWRMb2FkS1c6IDEzLjIsXG4gICAgICAgIHJlbmV3YWJsZUNhcEtXOiAyMC41LFxuICAgICAgICB3ZWFyOiAwLFxuICAgICAgICBvdmVyY2xvY2s6IGZhbHNlLFxuICAgICAgICBhY3RpdmVMZWFrczogMCxcbiAgICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwRnJhbWUoZHQpO1xuICAgICAgICB9XG4gICAgICAgIHN5bmMoKTtcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgICAgc3luYygpO1xuICAgICAgfSxcbiAgICAgIHRyaWdnZXJTb25hcjogKCkgPT4ge1xuICAgICAgICB0aGlzLmhhbmRsZVNvbmFyVHJpZ2dlcigpO1xuICAgICAgICBzeW5jKCk7XG4gICAgICB9LFxuICAgICAgdG9nZ2xlT3ZlcmNsb2NrOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuaGFuZGxlT3ZlcmNsb2NrVG9nZ2xlKCk7XG4gICAgICAgIHN5bmMoKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyVHJlbW9yRm9yVGVzdDogKCkgPT4ge1xuICAgICAgICB0aGlzLnNpbS50cmlnZ2VyVHJlbW9yKDEpO1xuICAgICAgICBzeW5jKCk7XG4gICAgICB9LFxuICAgIH07XG4gICAgc3luYygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBzbmFwID0gdGhpcy5zaW0uZ2V0U25hcHNob3QoKTtcbiAgICBjb25zdCBib3RTY3JlZW4gPSB0aGlzLmdyaWRUb1NjcmVlbih0aGlzLnNpbS5yb2JvdC5jb2wsIHRoaXMuc2ltLnJvYm90LnJvdyk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gc25hcC5zY3JlZW4gPT09ICd2aWN0b3J5JyA/ICdnYW1lb3ZlcicgOiBzbmFwLnNjcmVlbjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY29yZSA9IHNuYXAuc2NvcmU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGl2ZXMgPSB0aGlzLnNpbS5jb3R0YWdlcy5maWx0ZXIoKGMpID0+IGMudGVtcEMgPj0gMTApLmxlbmd0aDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5kYXkgPSBzbmFwLmRheTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5jb3AgPSBOdW1iZXIoc25hcC5jb3AudG9GaXhlZCgyKSk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucmVnaW1lID0gc25hcC5yZWdpbWU7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuYXZnVGVtcEMgPSBOdW1iZXIoc25hcC5hdmdDb3R0YWdlVGVtcEMudG9GaXhlZCgxKSk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuZ3JpZExvYWRLVyA9IE51bWJlcihzbmFwLmdyaWRMb2FkS1cudG9GaXhlZCgxKSk7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucmVuZXdhYmxlQ2FwS1cgPSBOdW1iZXIoc25hcC5yZW5ld2FibGVDYXBLVy50b0ZpeGVkKDEpKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS53ZWFyID0gTnVtYmVyKHNuYXAud2Vhci50b0ZpeGVkKDEpKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5vdmVyY2xvY2sgPSBzbmFwLm92ZXJjbG9jaztcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5hY3RpdmVMZWFrcyA9IHNuYXAuYWN0aXZlTGVha3M7XG4gICAgd2luZG93LmdhbWUuc3RhdGUucGxheWVyID0geyB4OiBNYXRoLnJvdW5kKGJvdFNjcmVlbi54KSwgeTogTWF0aC5yb3VuZChib3RTY3JlZW4ueSkgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIGJnbTogSG93bCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHB1bXBIdW06IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFJlY29yZDxzdHJpbmcsIEhvd2w+ID0ge307XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHB1bXBJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICAgIEhvd2xlci5tdXRlKGluaXRpYWxNdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHJldHVybjtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9iZ21fZnJvc3RsaW5lLm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4zMixcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICB0aGlzLnB1bXBIdW0gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL3B1bXBfaHVtLndhdiddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4wOCxcbiAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgfSk7XG5cbiAgICBjb25zdCBzZnhGaWxlczogUmVjb3JkPHN0cmluZywgeyBwYXRoOiBzdHJpbmc7IHZvbHVtZTogbnVtYmVyIH0+ID0ge1xuICAgICAgc29uYXI6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zb25hcl9waW5nLndhdicsIHZvbHVtZTogMC41NSB9LFxuICAgICAgcmVwYWlyOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vY2xhbXBfcmVwYWlyLndhdicsIHZvbHVtZTogMC42NSB9LFxuICAgICAgdHJlbW9yOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vdHJlbW9yX3J1bWJsZS53YXYnLCB2b2x1bWU6IDAuNjUgfSxcbiAgICAgIGFsZXJ0OiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vYWxlcnRfY2hpbWUud2F2Jywgdm9sdW1lOiAwLjQ1IH0sXG4gICAgICB2YWx2ZTogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL3ZhbHZlX2NsaWNrLndhdicsIHZvbHVtZTogMC41IH0sXG4gICAgICBvdmVyY2xvY2s6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9vdmVyY2xvY2tfb24ud2F2Jywgdm9sdW1lOiAwLjU1IH0sXG4gICAgfTtcblxuICAgIGZvciAoY29uc3QgW2tleSwgY2ZnXSBvZiBPYmplY3QuZW50cmllcyhzZnhGaWxlcykpIHtcbiAgICAgIHRoaXMuc2Z4W2tleV0gPSBuZXcgSG93bCh7XG4gICAgICAgIHNyYzogW2NmZy5wYXRoXSxcbiAgICAgICAgdm9sdW1lOiBjZmcudm9sdW1lLFxuICAgICAgICBwcmVsb2FkOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5pdCgpO1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlIGF1dG9wbGF5IGVycm9ycyBpbiBoZWFkbGVzc1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgICBpZiAodGhpcy5wdW1wSHVtICYmICF0aGlzLnB1bXBIdW0ucGxheWluZygpKSB7XG4gICAgICB0aGlzLnB1bXBJZCA9IHRoaXMucHVtcEh1bS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZVB1bXBIdW0oYWN0aXZlOiBib29sZWFuLCBwdW1wRmxvdzogbnVtYmVyLCBvdmVyY2xvY2s6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQgfHwgIXRoaXMucHVtcEh1bSB8fCB0aGlzLnB1bXBJZCA9PT0gbnVsbCkgcmV0dXJuO1xuICAgIGlmICghYWN0aXZlKSB7XG4gICAgICB0aGlzLnB1bXBIdW0udm9sdW1lKDAuMDMsIHRoaXMucHVtcElkKTtcbiAgICAgIHRoaXMucHVtcEh1bS5yYXRlKDAuODUsIHRoaXMucHVtcElkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgdGFyZ2V0Vm9sID0gb3ZlcmNsb2NrID8gMC4xNiA6IDAuMDYgKyBwdW1wRmxvdyAqIDAuMDY7XG4gICAgY29uc3QgdGFyZ2V0UmF0ZSA9IG92ZXJjbG9jayA/IDEuNDIgOiAwLjc4ICsgcHVtcEZsb3cgKiAwLjM4O1xuICAgIHRoaXMucHVtcEh1bS52b2x1bWUodGFyZ2V0Vm9sLCB0aGlzLnB1bXBJZCk7XG4gICAgdGhpcy5wdW1wSHVtLnJhdGUodGFyZ2V0UmF0ZSwgdGhpcy5wdW1wSWQpO1xuICB9XG5cbiAgcHVibGljIHBsYXkobmFtZTogJ3NvbmFyJyB8ICdyZXBhaXInIHwgJ3RyZW1vcicgfCAnYWxlcnQnIHwgJ3ZhbHZlJyB8ICdvdmVyY2xvY2snKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBzb3VuZCA9IHRoaXMuc2Z4W25hbWVdO1xuICAgIGlmIChzb3VuZCkge1xuICAgICAgc291bmQucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICBIb3dsZXIubXV0ZShtdXRlKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG4iLCAiY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNhdmVkRGF0YSB7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBtdXRlZDogYm9vbGVhbjtcbn1cblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnZnJvc3RsaW5lX3RoZXJtYWxfZ3JpZF9zYXZlX3YxJztcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlZERhdGEoKTogUHJvbWlzZTxTYXZlZERhdGE+IHtcbiAgY29uc3QgZGVmYXVsdHM6IFNhdmVkRGF0YSA9IHsgYmVzdFNjb3JlOiAwLCBtdXRlZDogZmFsc2UgfTtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LmdldCkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5nZXQ8UGFydGlhbDxTYXZlZERhdGE+PihTVE9SQUdFX0tFWSwgZGVmYXVsdHMpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgaWYgKCFyZXMgfHwgdHlwZW9mIHJlcyAhPT0gJ29iamVjdCcpIHJldHVybiBkZWZhdWx0cztcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGJlc3RTY29yZTogdHlwZW9mIHJlcy5iZXN0U2NvcmUgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShyZXMuYmVzdFNjb3JlKSA/IHJlcy5iZXN0U2NvcmUgOiAwLFxuICAgICAgICBtdXRlZDogQm9vbGVhbihyZXMubXV0ZWQpLFxuICAgICAgfTtcbiAgICB9XG5cbiAgICBsZXQgcmF3OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJhdyA9IG1lbW9yeUZhbGxiYWNrLmdldChTVE9SQUdFX0tFWSkgPz8gbnVsbDtcbiAgICB9XG4gICAgaWYgKCFyYXcpIHJldHVybiBkZWZhdWx0cztcbiAgICBjb25zdCBwYXJzZWQgPSBKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlZERhdGE+O1xuICAgIHJldHVybiB7XG4gICAgICBiZXN0U2NvcmU6IHR5cGVvZiBwYXJzZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUocGFyc2VkLmJlc3RTY29yZSkgPyBwYXJzZWQuYmVzdFNjb3JlIDogMCxcbiAgICAgIG11dGVkOiBCb29sZWFuKHBhcnNlZC5tdXRlZCksXG4gICAgfTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRzO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlRGF0YShkYXRhOiBTYXZlZERhdGEpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U/LnNldCkge1xuICAgICAgd2luZG93LnBpbGxvd2ZvcnQuc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGRhdGEpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcmF3ID0gSlNPTi5zdHJpbmdpZnkoZGF0YSk7XG4gICAgdHJ5IHtcbiAgICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgcmF3KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIG1lbW9yeUZhbGxiYWNrLnNldChTVE9SQUdFX0tFWSwgcmF3KTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZSBzdG9yYWdlIGVycm9yc1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgQ290dGFnZVN0YXRlLFxuICBHcmlkQ29vcmQsXG4gIFBpcGVKb2ludCxcbiAgUm9ib3RTdGF0ZSxcbiAgUm9ja1R5cGUsXG4gIFNjcmVlblN0YXRlLFxuICBTaW1FdmVudCxcbiAgU2ltU25hcHNob3QsXG4gIFRoZXJtYWxSZWdpbWUsXG4gIFZhbHZlTGV2ZWwsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JJRF9DT0xTID0gMTI7XG5leHBvcnQgY29uc3QgR1JJRF9ST1dTID0gNTtcbmV4cG9ydCBjb25zdCBEQVlfRFVSQVRJT05fU0VDID0gMzY7XG5leHBvcnQgY29uc3QgTUFYX0RBWVMgPSA1O1xuXG5jb25zdCBWQUxWRV9XRUlHSFRTOiBSZWNvcmQ8VmFsdmVMZXZlbCwgbnVtYmVyPiA9IHtcbiAgZWNvOiAwLjU1LFxuICBub3JtYWw6IDEuMCxcbiAgYm9vc3Q6IDEuNTUsXG59O1xuXG5jb25zdCBWQUxWRV9PUkRFUjogVmFsdmVMZXZlbFtdID0gWydlY28nLCAnbm9ybWFsJywgJ2Jvb3N0J107XG5cbmludGVyZmFjZSBEYXlTY2hlZHVsZSB7XG4gIGJhc2VUZW1wQzogbnVtYmVyO1xuICBzbmFwVGVtcEM6IG51bWJlcjtcbiAgbGFiZWw6IHN0cmluZztcbiAgc25hcExhYmVsOiBzdHJpbmc7XG4gIHdpbmRCb251c0tXOiBudW1iZXI7XG59XG5cbmNvbnN0IERBWV9TQ0hFRFVMRTogRGF5U2NoZWR1bGVbXSA9IFtcbiAgeyBiYXNlVGVtcEM6IC02LCBzbmFwVGVtcEM6IC0xMywgbGFiZWw6ICdDQUxNIFNOT1cnLCBzbmFwTGFiZWw6ICdGUk9TVCBHVVNUJywgd2luZEJvbnVzS1c6IDAgfSxcbiAgeyBiYXNlVGVtcEM6IC0xMSwgc25hcFRlbXBDOiAtMjAsIGxhYmVsOiAnQlJJU0sgV0lORCcsIHNuYXBMYWJlbDogJ0NPTEQgU05BUCcsIHdpbmRCb251c0tXOiAxLjUgfSxcbiAgeyBiYXNlVGVtcEM6IC0xNSwgc25hcFRlbXBDOiAtMjUsIGxhYmVsOiAnU05PVyBTUVVBTEwnLCBzbmFwTGFiZWw6ICdCTElaWkFSRCcsIHdpbmRCb251c0tXOiAyLjggfSxcbiAgeyBiYXNlVGVtcEM6IC0xOSwgc25hcFRlbXBDOiAtMzAsIGxhYmVsOiAnQVJDVElDIEZST05UJywgc25hcExhYmVsOiAnUE9MQVIgVk9SVEVYJywgd2luZEJvbnVzS1c6IDMuNSB9LFxuICB7IGJhc2VUZW1wQzogLTIyLCBzbmFwVGVtcEM6IC0zNCwgbGFiZWw6ICdERUVQIFdJTlRFUicsIHNuYXBMYWJlbDogJ0RFRVAgRlJFRVpFJywgd2luZEJvbnVzS1c6IDQuMCB9LFxuXTtcblxuZXhwb3J0IGNsYXNzIFRoZXJtYWxTaW11bGF0aW9uIHtcbiAgcHVibGljIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwdWJsaWMgZGF5ID0gMTtcbiAgcHVibGljIGRheVByb2dyZXNzID0gMDtcbiAgcHVibGljIGVsYXBzZWQgPSAwO1xuICBwdWJsaWMgYW1iaWVudFRlbXBDID0gLTY7XG4gIHB1YmxpYyB3ZWF0aGVyTGFiZWwgPSAnQ0FMTSBTTk9XJztcbiAgcHVibGljIGNvbGRTbmFwQWN0aXZlID0gZmFsc2U7XG5cbiAgcHVibGljIHB1bXBGbG93ID0gMC43ODsgLy8gMC40NSAuLiAxLjBcbiAgcHVibGljIG92ZXJjbG9jayA9IGZhbHNlO1xuICBwdWJsaWMgcHJlc3N1cmUgPSAxLjA7IC8vIDAuMjUgLi4gMS4wXG4gIHB1YmxpYyBjb3AgPSA0LjM7XG4gIHB1YmxpYyByZWdpbWU6IFRoZXJtYWxSZWdpbWUgPSAnbGF0ZW50JztcblxuICBwdWJsaWMgZ3JpZExvYWRLVyA9IDEzLjU7XG4gIHB1YmxpYyByZW5ld2FibGVDYXBLVyA9IDIwLjU7XG4gIHB1YmxpYyBncmlkU3RyZXNzID0gMDsgLy8gMCAuLiAxICgxID0gYnJvd25vdXQgZmFpbClcbiAgcHVibGljIHdlYXIgPSAwOyAvLyAwIC4uIDEwMFxuXG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBsZWFrc1JlcGFpcmVkID0gMDtcbiAgcHVibGljIGZhaWxSZWFzb24gPSAnJztcbiAgcHVibGljIGF2Z0NvcEFjY3VtID0gNC4yO1xuICBwcml2YXRlIGNvcFNhbXBsZXMgPSAwO1xuXG4gIHB1YmxpYyBjb3R0YWdlczogQ290dGFnZVN0YXRlW10gPSBbXTtcbiAgcHVibGljIGpvaW50czogUGlwZUpvaW50W10gPSBbXTtcbiAgcHVibGljIHJvY2tHcmlkOiBSb2NrVHlwZVtdW10gPSBbXTtcbiAgcHVibGljIHJvYm90ITogUm9ib3RTdGF0ZTtcblxuICBwcml2YXRlIHRyZW1vclRpbWVyID0gMTEuNTtcbiAgcHJpdmF0ZSBhbGVydENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBjb2xkU25hcE5vdGlmaWVkRGF5ID0gMDtcbiAgcHJpdmF0ZSBybmdTdGF0ZSA9IDEzMzc7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5yZXNldCgndGl0bGUnKTtcbiAgfVxuXG4gIHByaXZhdGUgbmV4dFJhbmQoKTogbnVtYmVyIHtcbiAgICB0aGlzLnJuZ1N0YXRlID0gKHRoaXMucm5nU3RhdGUgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgcmV0dXJuIHRoaXMucm5nU3RhdGUgLyA0Mjk0OTY3Mjk2O1xuICB9XG5cbiAgcHVibGljIHJlc2V0KHNjcmVlbjogU2NyZWVuU3RhdGUgPSAncGxheWluZycpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9IHNjcmVlbjtcbiAgICB0aGlzLmRheSA9IDE7XG4gICAgdGhpcy5kYXlQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLmFtYmllbnRUZW1wQyA9IC02O1xuICAgIHRoaXMud2VhdGhlckxhYmVsID0gJ0NBTE0gU05PVyc7XG4gICAgdGhpcy5jb2xkU25hcEFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgdGhpcy5wdW1wRmxvdyA9IDAuNzg7XG4gICAgdGhpcy5vdmVyY2xvY2sgPSBmYWxzZTtcbiAgICB0aGlzLnByZXNzdXJlID0gMS4wO1xuICAgIHRoaXMuY29wID0gNC4zNTtcbiAgICB0aGlzLnJlZ2ltZSA9ICdsYXRlbnQnO1xuXG4gICAgdGhpcy5ncmlkTG9hZEtXID0gMTMuMjtcbiAgICB0aGlzLnJlbmV3YWJsZUNhcEtXID0gMjAuNTtcbiAgICB0aGlzLmdyaWRTdHJlc3MgPSAwO1xuICAgIHRoaXMud2VhciA9IDA7XG5cbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxlYWtzUmVwYWlyZWQgPSAwO1xuICAgIHRoaXMuZmFpbFJlYXNvbiA9ICcnO1xuICAgIHRoaXMuYXZnQ29wQWNjdW0gPSA0LjM7XG4gICAgdGhpcy5jb3BTYW1wbGVzID0gMTtcblxuICAgIHRoaXMudHJlbW9yVGltZXIgPSAxMS41O1xuICAgIHRoaXMuYWxlcnRDb29sZG93biA9IDA7XG4gICAgdGhpcy5jb2xkU25hcE5vdGlmaWVkRGF5ID0gMDtcbiAgICB0aGlzLnJuZ1N0YXRlID0gMTMzNztcblxuICAgIHRoaXMuY290dGFnZXMgPSBbXG4gICAgICB7IGlkOiAwLCBuYW1lOiAnQmlyY2gnLCBub3JtWDogMC4yMCwgdGVtcEM6IDIwLjgsIHRhcmdldEM6IDIwLCB2YWx2ZTogJ25vcm1hbCcsIGhlYXRJbktXOiAxNCwgZnJlZXplVGltZXI6IDAgfSxcbiAgICAgIHsgaWQ6IDEsIG5hbWU6ICdQaW5lJywgbm9ybVg6IDAuMzksIHRlbXBDOiAyMS4xLCB0YXJnZXRDOiAyMCwgdmFsdmU6ICdub3JtYWwnLCBoZWF0SW5LVzogMTQsIGZyZWV6ZVRpbWVyOiAwIH0sXG4gICAgICB7IGlkOiAyLCBuYW1lOiAnRmpvcmQnLCBub3JtWDogMC42MSwgdGVtcEM6IDIwLjYsIHRhcmdldEM6IDIwLCB2YWx2ZTogJ25vcm1hbCcsIGhlYXRJbktXOiAxNCwgZnJlZXplVGltZXI6IDAgfSxcbiAgICAgIHsgaWQ6IDMsIG5hbWU6ICdBdXJvcmEnLCBub3JtWDogMC44MCwgdGVtcEM6IDIwLjQsIHRhcmdldEM6IDIwLCB2YWx2ZTogJ25vcm1hbCcsIGhlYXRJbktXOiAxNCwgZnJlZXplVGltZXI6IDAgfSxcbiAgICBdO1xuXG4gICAgdGhpcy5qb2ludHMgPSBbXG4gICAgICB7IGlkOiAwLCBsYWJlbDogJ0JpcmNoIFJpc2VyJywgY29sOiAyLCByb3c6IDAuNTUsIGJyYW5jaENvdHRhZ2U6IDAsIGxlYWtpbmc6IGZhbHNlLCByZXBhaXJQcm9ncmVzczogMCB9LFxuICAgICAgeyBpZDogMSwgbGFiZWw6ICdQaW5lIFJpc2VyJywgY29sOiA0LCByb3c6IDAuNTUsIGJyYW5jaENvdHRhZ2U6IDEsIGxlYWtpbmc6IGZhbHNlLCByZXBhaXJQcm9ncmVzczogMCB9LFxuICAgICAgeyBpZDogMiwgbGFiZWw6ICdGam9yZCBSaXNlcicsIGNvbDogNywgcm93OiAwLjU1LCBicmFuY2hDb3R0YWdlOiAyLCBsZWFraW5nOiBmYWxzZSwgcmVwYWlyUHJvZ3Jlc3M6IDAgfSxcbiAgICAgIHsgaWQ6IDMsIGxhYmVsOiAnQXVyb3JhIFJpc2VyJywgY29sOiA5LCByb3c6IDAuNTUsIGJyYW5jaENvdHRhZ2U6IDMsIGxlYWtpbmc6IGZhbHNlLCByZXBhaXJQcm9ncmVzczogMCB9LFxuICAgICAgeyBpZDogNCwgbGFiZWw6ICdXZXN0IEV2YXAnLCBjb2w6IDMsIHJvdzogMywgYnJhbmNoQ290dGFnZTogLTEsIGxlYWtpbmc6IGZhbHNlLCByZXBhaXJQcm9ncmVzczogMCB9LFxuICAgICAgeyBpZDogNSwgbGFiZWw6ICdFYXN0IEV2YXAnLCBjb2w6IDgsIHJvdzogMywgYnJhbmNoQ290dGFnZTogLTEsIGxlYWtpbmc6IGZhbHNlLCByZXBhaXJQcm9ncmVzczogMCB9LFxuICAgIF07XG5cbiAgICB0aGlzLmJ1aWxkUm9ja0dyaWQoKTtcblxuICAgIHRoaXMucm9ib3QgPSB7XG4gICAgICBjb2w6IDQuMzUsXG4gICAgICByb3c6IDIuMCxcbiAgICAgIHRhcmdldENvbDogbnVsbCxcbiAgICAgIHRhcmdldFJvdzogbnVsbCxcbiAgICAgIGZhY2luZzogMSxcbiAgICAgIGNsYW1waW5nSm9pbnRJZDogbnVsbCxcbiAgICAgIHNvbmFyQ29vbGRvd246IDAsXG4gICAgICBzb25hclJldmVhbFRpbWVyOiAwLFxuICAgICAgc29uYXJXYXZlUmFkaXVzOiAwLFxuICAgICAgc29uYXJQYXRoOiBbXSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFJvY2tHcmlkKCk6IHZvaWQge1xuICAgIHRoaXMucm9ja0dyaWQgPSBbXTtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IEdSSURfUk9XUzsgcisrKSB7XG4gICAgICBjb25zdCByb3c6IFJvY2tUeXBlW10gPSBbXTtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9DT0xTOyBjKyspIHtcbiAgICAgICAgcm93LnB1c2goJ3NvZnQnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucm9ja0dyaWQucHVzaChyb3cpO1xuICAgIH1cblxuICAgIC8vIE1hcmsgcGlwZSBjb3JyaWRvcnMgYXMgZmFzdCBtYWludGVuYW5jZSB0dW5uZWxzXG4gICAgZm9yIChsZXQgYyA9IDI7IGMgPD0gOTsgYysrKSB7XG4gICAgICB0aGlzLnJvY2tHcmlkWzBdW2NdID0gJ3BpcGUnO1xuICAgICAgdGhpcy5yb2NrR3JpZFszXVtjXSA9ICdwaXBlJztcbiAgICAgIHRoaXMucm9ja0dyaWRbNF1bY10gPSAncGlwZSc7XG4gICAgfVxuICAgIGZvciAoY29uc3QgYyBvZiBbMiwgNCwgNSwgNiwgNywgOV0pIHtcbiAgICAgIHRoaXMucm9ja0dyaWRbMV1bY10gPSAncGlwZSc7XG4gICAgfVxuICAgIGZvciAoY29uc3QgYyBvZiBbMywgNSwgNiwgOF0pIHtcbiAgICAgIHRoaXMucm9ja0dyaWRbMl1bY10gPSAncGlwZSc7XG4gICAgfVxuXG4gICAgLy8gUGxhY2UgZGVuc2UgZ3Jhbml0ZSB2ZWlucyBvZmYgdGhlIG1haW4gcGlwZSBjb3JyaWRvcnNcbiAgICBjb25zdCBncmFuaXRlQ2VsbHM6IFtudW1iZXIsIG51bWJlcl1bXSA9IFtcbiAgICAgIFsxLCAwXSwgWzEsIDFdLCBbMiwgMV0sIFsyLCAyXSwgWzEsIDNdLFxuICAgICAgWzIsIDRdLCBbMiwgN10sIFsxLCA4XSwgWzIsIDldLCBbMiwgMTBdLFxuICAgICAgWzEsIDEwXSwgWzEsIDExXSwgWzMsIDFdLCBbMywgMTBdLCBbNCwgMV0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtyLCBjXSBvZiBncmFuaXRlQ2VsbHMpIHtcbiAgICAgIGlmIChyID49IDAgJiYgciA8IEdSSURfUk9XUyAmJiBjID49IDAgJiYgYyA8IEdSSURfQ09MUykge1xuICAgICAgICB0aGlzLnJvY2tHcmlkW3JdW2NdID0gJ2dyYW5pdGUnO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjeWNsZVZhbHZlKGNvdHRhZ2VJZDogbnVtYmVyKTogVmFsdmVMZXZlbCB7XG4gICAgY29uc3QgY290dGFnZSA9IHRoaXMuY290dGFnZXNbY290dGFnZUlkXTtcbiAgICBpZiAoIWNvdHRhZ2UpIHJldHVybiAnbm9ybWFsJztcbiAgICBjb25zdCBpZHggPSBWQUxWRV9PUkRFUi5pbmRleE9mKGNvdHRhZ2UudmFsdmUpO1xuICAgIGNvdHRhZ2UudmFsdmUgPSBWQUxWRV9PUkRFUlsoaWR4ICsgMSkgJSBWQUxWRV9PUkRFUi5sZW5ndGhdO1xuICAgIHJldHVybiBjb3R0YWdlLnZhbHZlO1xuICB9XG5cbiAgcHVibGljIGFkanVzdFB1bXBGbG93KGRlbHRhOiBudW1iZXIpOiBudW1iZXIge1xuICAgIHRoaXMucHVtcEZsb3cgPSBNYXRoLm1heCgwLjQ1LCBNYXRoLm1pbigxLjAsIE1hdGgucm91bmQoKHRoaXMucHVtcEZsb3cgKyBkZWx0YSkgKiAxMDApIC8gMTAwKSk7XG4gICAgcmV0dXJuIHRoaXMucHVtcEZsb3c7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlT3ZlcmNsb2NrKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMub3ZlcmNsb2NrID0gIXRoaXMub3ZlcmNsb2NrO1xuICAgIHJldHVybiB0aGlzLm92ZXJjbG9jaztcbiAgfVxuXG4gIHB1YmxpYyBzZXRSb2JvdFRhcmdldChjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJvYm90LnRhcmdldENvbCA9IE1hdGgubWF4KDAuNCwgTWF0aC5taW4oR1JJRF9DT0xTIC0gMC40LCBjb2wpKTtcbiAgICB0aGlzLnJvYm90LnRhcmdldFJvdyA9IE1hdGgubWF4KDAuMywgTWF0aC5taW4oR1JJRF9ST1dTIC0gMC4zLCByb3cpKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU29uYXIoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMucm9ib3Quc29uYXJDb29sZG93biA+IDApIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnJvYm90LnNvbmFyQ29vbGRvd24gPSAzLjI7XG4gICAgdGhpcy5yb2JvdC5zb25hclJldmVhbFRpbWVyID0gMTQuMDtcbiAgICB0aGlzLnJvYm90LnNvbmFyV2F2ZVJhZGl1cyA9IDAuMjU7XG4gICAgdGhpcy5yZWNvbXB1dGVTb25hclBhdGgoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyByZWNvbXB1dGVTb25hclBhdGgoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRDb2wgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihHUklEX0NPTFMgLSAxLCBNYXRoLnJvdW5kKHRoaXMucm9ib3QuY29sKSkpO1xuICAgIGNvbnN0IHN0YXJ0Um93ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oR1JJRF9ST1dTIC0gMSwgTWF0aC5yb3VuZCh0aGlzLnJvYm90LnJvdykpKTtcblxuICAgIGNvbnN0IGxlYWtpbmcgPSB0aGlzLmpvaW50cy5maWx0ZXIoKGopID0+IGoubGVha2luZyk7XG4gICAgbGV0IHRhcmdldDogR3JpZENvb3JkO1xuICAgIGlmIChsZWFraW5nLmxlbmd0aCA+IDApIHtcbiAgICAgIGxlYWtpbmcuc29ydChcbiAgICAgICAgKGEsIGIpID0+XG4gICAgICAgICAgTWF0aC5oeXBvdChhLmNvbCAtIHRoaXMucm9ib3QuY29sLCBhLnJvdyAtIHRoaXMucm9ib3Qucm93KSAtXG4gICAgICAgICAgTWF0aC5oeXBvdChiLmNvbCAtIHRoaXMucm9ib3QuY29sLCBiLnJvdyAtIHRoaXMucm9ib3Qucm93KSxcbiAgICAgICk7XG4gICAgICB0YXJnZXQgPSB7IGNvbDogbGVha2luZ1swXS5jb2wsIHJvdzogbGVha2luZ1swXS5yb3cgfTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGFyZ2V0ID0geyBjb2w6IDUsIHJvdzogMiB9O1xuICAgIH1cblxuICAgIHRoaXMucm9ib3Quc29uYXJQYXRoID0gdGhpcy5maW5kT3B0aW1hbFBhdGgoeyBjb2w6IHN0YXJ0Q29sLCByb3c6IHN0YXJ0Um93IH0sIHRhcmdldCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmRPcHRpbWFsUGF0aChzdGFydDogR3JpZENvb3JkLCBnb2FsOiBHcmlkQ29vcmQpOiBHcmlkQ29vcmRbXSB7XG4gICAgY29uc3Qga2V5ID0gKGM6IG51bWJlciwgcjogbnVtYmVyKSA9PiBgJHtjfSwke3J9YDtcbiAgICBjb25zdCBkaXN0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcbiAgICBjb25zdCBwcmV2ID0gbmV3IE1hcDxzdHJpbmcsIEdyaWRDb29yZD4oKTtcbiAgICBjb25zdCB2aXNpdGVkID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gICAgY29uc3QgcXVldWU6IHsgY29sOiBudW1iZXI7IHJvdzogbnVtYmVyOyBjb3N0OiBudW1iZXIgfVtdID0gW3sgY29sOiBzdGFydC5jb2wsIHJvdzogc3RhcnQucm93LCBjb3N0OiAwIH1dO1xuICAgIGRpc3Quc2V0KGtleShzdGFydC5jb2wsIHN0YXJ0LnJvdyksIDApO1xuXG4gICAgY29uc3QgZGlycyA9IFtcbiAgICAgIFsxLCAwXSxcbiAgICAgIFstMSwgMF0sXG4gICAgICBbMCwgMV0sXG4gICAgICBbMCwgLTFdLFxuICAgIF07XG5cbiAgICB3aGlsZSAocXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgcXVldWUuc29ydCgoYSwgYikgPT4gYS5jb3N0IC0gYi5jb3N0KTtcbiAgICAgIGNvbnN0IGN1cnIgPSBxdWV1ZS5zaGlmdCgpITtcbiAgICAgIGNvbnN0IGNrID0ga2V5KGN1cnIuY29sLCBjdXJyLnJvdyk7XG4gICAgICBpZiAodmlzaXRlZC5oYXMoY2spKSBjb250aW51ZTtcbiAgICAgIHZpc2l0ZWQuYWRkKGNrKTtcblxuICAgICAgaWYgKGN1cnIuY29sID09PSBnb2FsLmNvbCAmJiBjdXJyLnJvdyA9PT0gZ29hbC5yb3cpIGJyZWFrO1xuXG4gICAgICBmb3IgKGNvbnN0IFtkYywgZHJdIG9mIGRpcnMpIHtcbiAgICAgICAgY29uc3QgbmMgPSBjdXJyLmNvbCArIGRjO1xuICAgICAgICBjb25zdCBuciA9IGN1cnIucm93ICsgZHI7XG4gICAgICAgIGlmIChuYyA8IDAgfHwgbmMgPj0gR1JJRF9DT0xTIHx8IG5yIDwgMCB8fCBuciA+PSBHUklEX1JPV1MpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBuayA9IGtleShuYywgbnIpO1xuICAgICAgICBpZiAodmlzaXRlZC5oYXMobmspKSBjb250aW51ZTtcbiAgICAgICAgY29uc3Qgcm9jayA9IHRoaXMucm9ja0dyaWRbbnJdW25jXTtcbiAgICAgICAgY29uc3Qgc3RlcENvc3QgPSByb2NrID09PSAncGlwZScgPyAxLjAgOiByb2NrID09PSAnc29mdCcgPyAxLjM1IDogMy41O1xuICAgICAgICBjb25zdCBuZXh0Q29zdCA9IGN1cnIuY29zdCArIHN0ZXBDb3N0O1xuICAgICAgICBpZiAobmV4dENvc3QgPCAoZGlzdC5nZXQobmspID8/IEluZmluaXR5KSkge1xuICAgICAgICAgIGRpc3Quc2V0KG5rLCBuZXh0Q29zdCk7XG4gICAgICAgICAgcHJldi5zZXQobmssIHsgY29sOiBjdXJyLmNvbCwgcm93OiBjdXJyLnJvdyB9KTtcbiAgICAgICAgICBxdWV1ZS5wdXNoKHsgY29sOiBuYywgcm93OiBuciwgY29zdDogbmV4dENvc3QgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBwYXRoOiBHcmlkQ29vcmRbXSA9IFtdO1xuICAgIGxldCBjdXI6IEdyaWRDb29yZCB8IHVuZGVmaW5lZCA9IGdvYWw7XG4gICAgd2hpbGUgKGN1cikge1xuICAgICAgcGF0aC5wdXNoKGN1cik7XG4gICAgICBpZiAoY3VyLmNvbCA9PT0gc3RhcnQuY29sICYmIGN1ci5yb3cgPT09IHN0YXJ0LnJvdykgYnJlYWs7XG4gICAgICBjdXIgPSBwcmV2LmdldChrZXkoY3VyLmNvbCwgY3VyLnJvdykpO1xuICAgIH1cbiAgICByZXR1cm4gcGF0aC5yZXZlcnNlKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclRyZW1vcihjb3VudCA9IDEpOiBQaXBlSm9pbnRbXSB7XG4gICAgY29uc3QgaW50YWN0ID0gdGhpcy5qb2ludHMuZmlsdGVyKChqKSA9PiAhai5sZWFraW5nKTtcbiAgICBjb25zdCBmcmFjdHVyZWQ6IFBpcGVKb2ludFtdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudCAmJiBpbnRhY3QubGVuZ3RoID4gMDsgaSsrKSB7XG4gICAgICBjb25zdCBpZHggPSBNYXRoLmZsb29yKHRoaXMubmV4dFJhbmQoKSAqIGludGFjdC5sZW5ndGgpO1xuICAgICAgY29uc3QgY2hvc2VuID0gaW50YWN0LnNwbGljZShpZHgsIDEpWzBdO1xuICAgICAgY2hvc2VuLmxlYWtpbmcgPSB0cnVlO1xuICAgICAgY2hvc2VuLnJlcGFpclByb2dyZXNzID0gMDtcbiAgICAgIGZyYWN0dXJlZC5wdXNoKGNob3Nlbik7XG4gICAgfVxuICAgIGlmICh0aGlzLnJvYm90LnNvbmFyUmV2ZWFsVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnJlY29tcHV0ZVNvbmFyUGF0aCgpO1xuICAgIH1cbiAgICByZXR1cm4gZnJhY3R1cmVkO1xuICB9XG5cbiAgcHVibGljIHN0ZXAoZHQ6IG51bWJlciwgaW5wdXRYOiBudW1iZXIsIGlucHV0WTogbnVtYmVyKTogU2ltRXZlbnRbXSB7XG4gICAgY29uc3QgZXZlbnRzOiBTaW1FdmVudFtdID0gW107XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oTWF0aC5tYXgoZHQsIDApLCAwLjEpO1xuXG4gICAgLy8gVXBkYXRlIHNvbmFyIHZpc3VhbCByaW5nIGV2ZW4gb24gdGl0bGUgc2NyZWVuIGZvciBhbWJpZW50IGZlZWxcbiAgICBpZiAodGhpcy5yb2JvdC5zb25hcldhdmVSYWRpdXMgPiAwKSB7XG4gICAgICB0aGlzLnJvYm90LnNvbmFyV2F2ZVJhZGl1cyArPSBjbGFtcGVkRHQgKiA4LjU7XG4gICAgICBpZiAodGhpcy5yb2JvdC5zb25hcldhdmVSYWRpdXMgPiAxNCkge1xuICAgICAgICB0aGlzLnJvYm90LnNvbmFyV2F2ZVJhZGl1cyA9IDA7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLnJvYm90LnNvbmFyQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLnJvYm90LnNvbmFyQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLnJvYm90LnNvbmFyQ29vbGRvd24gLSBjbGFtcGVkRHQpO1xuICAgIH1cbiAgICBpZiAodGhpcy5yb2JvdC5zb25hclJldmVhbFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5yb2JvdC5zb25hclJldmVhbFRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5yb2JvdC5zb25hclJldmVhbFRpbWVyIC0gY2xhbXBlZER0KTtcbiAgICAgIGlmICh0aGlzLnJvYm90LnNvbmFyUmV2ZWFsVGltZXIgPT09IDApIHtcbiAgICAgICAgdGhpcy5yb2JvdC5zb25hclBhdGggPSBbXTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgcmV0dXJuIGV2ZW50cztcbiAgICB9XG5cbiAgICB0aGlzLmVsYXBzZWQgKz0gY2xhbXBlZER0O1xuICAgIGlmICh0aGlzLmFsZXJ0Q29vbGRvd24gPiAwKSB0aGlzLmFsZXJ0Q29vbGRvd24gLT0gY2xhbXBlZER0O1xuXG4gICAgLy8gMS4gRGF5IHByb2dyZXNzaW9uICYgQ29sZCBTbmFwIHdlYXRoZXIgY3VydmVcbiAgICBjb25zdCB0b3RhbERheUZsb2F0ID0gdGhpcy5lbGFwc2VkIC8gREFZX0RVUkFUSU9OX1NFQztcbiAgICBjb25zdCBuZXdEYXkgPSBNYXRoLm1pbihNQVhfREFZUywgTWF0aC5mbG9vcih0b3RhbERheUZsb2F0KSArIDEpO1xuICAgIGlmIChuZXdEYXkgPiB0aGlzLmRheSkge1xuICAgICAgdGhpcy5kYXkgPSBuZXdEYXk7XG4gICAgICBldmVudHMucHVzaCh7IHR5cGU6ICdkYXlfYWR2YW5jZScsIG1lc3NhZ2U6IGBEQVkgJHt0aGlzLmRheX0gQkVHSU5TYCB9KTtcbiAgICB9XG4gICAgdGhpcy5kYXlQcm9ncmVzcyA9IE1hdGgubWluKDEsIHRvdGFsRGF5RmxvYXQgLSAodGhpcy5kYXkgLSAxKSk7XG5cbiAgICBpZiAodG90YWxEYXlGbG9hdCA+PSBNQVhfREFZUykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAndmljdG9yeSc7XG4gICAgICB0aGlzLnNjb3JlICs9IDEwMDA7XG4gICAgICBldmVudHMucHVzaCh7IHR5cGU6ICd2aWN0b3J5JywgbWVzc2FnZTogJ1dJTlRFUiBTSElGVCBDT01QTEVURSEnIH0pO1xuICAgICAgcmV0dXJuIGV2ZW50cztcbiAgICB9XG5cbiAgICBjb25zdCBzY2hlZCA9IERBWV9TQ0hFRFVMRVt0aGlzLmRheSAtIDFdO1xuICAgIC8vIENvbGQgc25hcCBoaXRzIGJldHdlZW4gNDUlIGFuZCA4MCUgb2YgZWFjaCBkYXlcbiAgICBjb25zdCBzbmFwV2luZG93ID0gdGhpcy5kYXlQcm9ncmVzcyA+PSAwLjQ1ICYmIHRoaXMuZGF5UHJvZ3Jlc3MgPD0gMC44MDtcbiAgICBjb25zdCBzbmFwRW52ZWxvcGUgPSBzbmFwV2luZG93XG4gICAgICA/IE1hdGguc2luKCgodGhpcy5kYXlQcm9ncmVzcyAtIDAuNDUpIC8gMC4zNSkgKiBNYXRoLlBJKVxuICAgICAgOiAwO1xuICAgIHRoaXMuY29sZFNuYXBBY3RpdmUgPSBzbmFwRW52ZWxvcGUgPiAwLjI1O1xuICAgIGlmICh0aGlzLmNvbGRTbmFwQWN0aXZlICYmIHRoaXMuY29sZFNuYXBOb3RpZmllZERheSA8IHRoaXMuZGF5KSB7XG4gICAgICB0aGlzLmNvbGRTbmFwTm90aWZpZWREYXkgPSB0aGlzLmRheTtcbiAgICAgIGV2ZW50cy5wdXNoKHsgdHlwZTogJ2NvbGRfc25hcCcsIG1lc3NhZ2U6IGAke3NjaGVkLnNuYXBMYWJlbH0hICR7c2NoZWQuc25hcFRlbXBDfVx1MDBCMENgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjI4KSAqIDEuNDtcbiAgICB0aGlzLmFtYmllbnRUZW1wQyA9XG4gICAgICBzY2hlZC5iYXNlVGVtcEMgKyAoc2NoZWQuc25hcFRlbXBDIC0gc2NoZWQuYmFzZVRlbXBDKSAqIHNuYXBFbnZlbG9wZSArIHdhdmU7XG4gICAgdGhpcy53ZWF0aGVyTGFiZWwgPSB0aGlzLmNvbGRTbmFwQWN0aXZlID8gc2NoZWQuc25hcExhYmVsIDogc2NoZWQubGFiZWw7XG5cbiAgICAvLyAyLiBSZW5ld2FibGUgZWxlY3RyaWNhbCBjYXBhY2l0eSAod2luZCArIGh5ZHJvKVxuICAgIGNvbnN0IHdpbmRGbHVjdCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuNDUpICogMi4xICsgTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMC4xOSkgKiAxLjI7XG4gICAgdGhpcy5yZW5ld2FibGVDYXBLVyA9IE1hdGgubWF4KFxuICAgICAgMTQuNSxcbiAgICAgIE1hdGgubWluKDI3LjAsIDE5LjIgKyBzY2hlZC53aW5kQm9udXNLVyArICh0aGlzLmNvbGRTbmFwQWN0aXZlID8gMi4yIDogMCkgKyB3aW5kRmx1Y3QpLFxuICAgICk7XG5cbiAgICAvLyAzLiBTZWlzbWljIHRyZW1vcnNcbiAgICB0aGlzLnRyZW1vclRpbWVyIC09IGNsYW1wZWREdDtcbiAgICBpZiAodGhpcy50cmVtb3JUaW1lciA8PSAwKSB7XG4gICAgICBjb25zdCBsZWFrQ291bnQgPSB0aGlzLmRheSA+PSA0ICYmIHRoaXMubmV4dFJhbmQoKSA8IDAuMzUgPyAyIDogMTtcbiAgICAgIGNvbnN0IGZyYWN0dXJlZCA9IHRoaXMudHJpZ2dlclRyZW1vcihsZWFrQ291bnQpO1xuICAgICAgaWYgKGZyYWN0dXJlZC5sZW5ndGggPiAwKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKHtcbiAgICAgICAgICB0eXBlOiAndHJlbW9yJyxcbiAgICAgICAgICBtZXNzYWdlOiBgVFJFTU9SISAke2ZyYWN0dXJlZC5tYXAoKGYpID0+IGYubGFiZWwpLmpvaW4oJyAmICcpfSBGUkFDVFVSRURgLFxuICAgICAgICAgIGpvaW50SWQ6IGZyYWN0dXJlZFswXS5pZCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLnRyZW1vclRpbWVyID0gTWF0aC5tYXgoMTUsIDI0IC0gdGhpcy5kYXkgKiAxLjgpICsgdGhpcy5uZXh0UmFuZCgpICogNjtcbiAgICB9XG5cbiAgICAvLyA0LiBSZWZyaWdlcmFudCBwcmVzc3VyZSAmIFBoYXNlLUNoYW5nZSBMYXRlbnQgSGVhdCB2cyBTZW5zaWJsZSBDT1BcbiAgICBjb25zdCBhY3RpdmVMZWFrcyA9IHRoaXMuam9pbnRzLmZpbHRlcigoaikgPT4gai5sZWFraW5nKS5sZW5ndGg7XG4gICAgaWYgKGFjdGl2ZUxlYWtzID4gMCkge1xuICAgICAgY29uc3QgZHJvcFJhdGUgPSAwLjA0NSAqIGFjdGl2ZUxlYWtzO1xuICAgICAgdGhpcy5wcmVzc3VyZSA9IE1hdGgubWF4KDAuMjgsIHRoaXMucHJlc3N1cmUgLSBkcm9wUmF0ZSAqIGNsYW1wZWREdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucHJlc3N1cmUgPSBNYXRoLm1pbigxLjAsIHRoaXMucHJlc3N1cmUgKyAwLjE0ICogY2xhbXBlZER0KTtcbiAgICB9XG5cbiAgICBjb25zdCBlZmZlY3RpdmVGbG93ID0gdGhpcy5wdW1wRmxvdyArICh0aGlzLm92ZXJjbG9jayA/IDAuNDUgOiAwKTtcbiAgICAvLyBMYXRlbnQgcGhhc2UtY2hhbmdlIHJlZ2ltZSByZXF1aXJlcyBoZWFsdGh5IHByZXNzdXJlICg+PSAwLjYyKSBhbmQgY2lyY3VsYXRpb25cbiAgICBjb25zdCBpblBoYXNlQ2hhbmdlID0gdGhpcy5wcmVzc3VyZSA+PSAwLjYyICYmIGVmZmVjdGl2ZUZsb3cgPj0gMC41O1xuICAgIHRoaXMucmVnaW1lID0gaW5QaGFzZUNoYW5nZSA/ICdsYXRlbnQnIDogJ3NlbnNpYmxlJztcblxuICAgIC8vIENhcm5vdC1pbnNwaXJlZCBDT1A6IExhdGVudCB2YXBvcml6YXRpb24vY29uZGVuc2F0aW9uIGNhcnJpZXMgZmFyIG1vcmUgZW5lcmd5IHBlciBsaXRlclxuICAgIGNvbnN0IG91dGRvb3JQZW5hbHR5ID0gTWF0aC5tYXgoMCwgKC10aGlzLmFtYmllbnRUZW1wQyAtIDYpICogMC4wMTgpO1xuICAgIGlmIChpblBoYXNlQ2hhbmdlKSB7XG4gICAgICBjb25zdCBsYXRlbnRCb29zdCA9IDEuNjUgKiAoKHRoaXMucHJlc3N1cmUgLSAwLjU1KSAvIDAuNDUpO1xuICAgICAgdGhpcy5jb3AgPSBNYXRoLm1heCgyLjksIE1hdGgubWluKDQuOCwgMy4xNSArIGxhdGVudEJvb3N0IC0gb3V0ZG9vclBlbmFsdHkpKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU2Vuc2libGUtb25seSBoZWF0IHRyYW5zZmVyIG1vdmVzIGZhciBsZXNzIGVuZXJneSBwZXIgbGl0ZXJcbiAgICAgIHRoaXMuY29wID0gTWF0aC5tYXgoMS4wNSwgTWF0aC5taW4oMS44NSwgMS4xNSArIHRoaXMucHJlc3N1cmUgKiAwLjg1IC0gb3V0ZG9vclBlbmFsdHkgKiAwLjQpKTtcbiAgICB9XG5cbiAgICB0aGlzLmF2Z0NvcEFjY3VtID0gKHRoaXMuYXZnQ29wQWNjdW0gKiB0aGlzLmNvcFNhbXBsZXMgKyB0aGlzLmNvcCkgLyAodGhpcy5jb3BTYW1wbGVzICsgMSk7XG4gICAgdGhpcy5jb3BTYW1wbGVzKys7XG5cbiAgICAvLyA1LiBFbGVjdHJpY2FsIEdyaWQgTG9hZCAmIE92ZXJjbG9ja2VyIFdlYXJcbiAgICBjb25zdCB2YWx2ZUJvb3N0Q291bnQgPSB0aGlzLmNvdHRhZ2VzLmZpbHRlcigoYykgPT4gYy52YWx2ZSA9PT0gJ2Jvb3N0JykubGVuZ3RoO1xuICAgIGNvbnN0IGJhc2VMb2FkID0gNS4yICsgdGhpcy5wdW1wRmxvdyAqIDEwLjIgKyB2YWx2ZUJvb3N0Q291bnQgKiAwLjc7XG4gICAgdGhpcy5ncmlkTG9hZEtXID0gdGhpcy5vdmVyY2xvY2sgPyBiYXNlTG9hZCAqIDEuMzggOiBiYXNlTG9hZDtcblxuICAgIGlmICh0aGlzLmdyaWRMb2FkS1cgPiB0aGlzLnJlbmV3YWJsZUNhcEtXKSB7XG4gICAgICBjb25zdCBvdmVybG9hZFJhdGlvID0gKHRoaXMuZ3JpZExvYWRLVyAtIHRoaXMucmVuZXdhYmxlQ2FwS1cpIC8gNi4wO1xuICAgICAgdGhpcy5ncmlkU3RyZXNzID0gTWF0aC5taW4oMSwgdGhpcy5ncmlkU3RyZXNzICsgKDAuMDkgKyBvdmVybG9hZFJhdGlvICogMC4wOCkgKiBjbGFtcGVkRHQpO1xuICAgICAgaWYgKHRoaXMuYWxlcnRDb29sZG93biA8PSAwKSB7XG4gICAgICAgIHRoaXMuYWxlcnRDb29sZG93biA9IDMuNTtcbiAgICAgICAgZXZlbnRzLnB1c2goeyB0eXBlOiAnYWxlcnQnLCBtZXNzYWdlOiAnR1JJRCBPVkVSTE9BRCEgUkVEVUNFIEZMT1cgT1IgT1ZFUkNMT0NLJyB9KTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmdyaWRTdHJlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgIHRoaXMuZmFpbFJlYXNvbiA9ICdFbGVjdHJpY2FsIGdyaWQgdHJpcHBlZCBmcm9tIHN1c3RhaW5lZCBvdmVybG9hZCBhYm92ZSByZW5ld2FibGUgY2FwYWNpdHkuJztcbiAgICAgICAgZXZlbnRzLnB1c2goeyB0eXBlOiAnZ2FtZW92ZXInLCBtZXNzYWdlOiB0aGlzLmZhaWxSZWFzb24gfSk7XG4gICAgICAgIHJldHVybiBldmVudHM7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZ3JpZFN0cmVzcyA9IE1hdGgubWF4KDAsIHRoaXMuZ3JpZFN0cmVzcyAtIDAuMTYgKiBjbGFtcGVkRHQpO1xuICAgIH1cblxuICAgIC8vIEVxdWlwbWVudCBXZWFyXG4gICAgaWYgKHRoaXMub3ZlcmNsb2NrKSB7XG4gICAgICB0aGlzLndlYXIgPSBNYXRoLm1pbigxMDAsIHRoaXMud2VhciArIDIuNTUgKiBjbGFtcGVkRHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndlYXIgPSBNYXRoLm1pbigxMDAsIHRoaXMud2VhciArIDAuMTIgKiB0aGlzLnB1bXBGbG93ICogY2xhbXBlZER0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy53ZWFyID49IDEwMCkge1xuICAgICAgdGhpcy53ZWFyID0gNjg7XG4gICAgICB0aGlzLm92ZXJjbG9jayA9IGZhbHNlO1xuICAgICAgdGhpcy5wcmVzc3VyZSA9IE1hdGgubWF4KDAuMzUsIHRoaXMucHJlc3N1cmUgLSAwLjM1KTtcbiAgICAgIHRoaXMudHJpZ2dlclRyZW1vcigyKTtcbiAgICAgIGV2ZW50cy5wdXNoKHsgdHlwZTogJ3J1cHR1cmUnLCBtZXNzYWdlOiAnT1ZFUkNMT0NLIFJVUFRVUkUhIDIgUElQRSBKT0lOVFMgQkxPV04nIH0pO1xuICAgIH1cblxuICAgIC8vIDYuIFRoZXJtYWwgRGlzdHJpYnV0aW9uIHRvIDQgTm9yZGljIENvdHRhZ2VzXG4gICAgY29uc3QgdG90YWxIZWF0S1cgPSB0aGlzLmdyaWRMb2FkS1cgKiB0aGlzLmNvcDtcbiAgICBsZXQgdG90YWxXZWlnaHQgPSAwO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvdHRhZ2VzKSB7XG4gICAgICB0b3RhbFdlaWdodCArPSBWQUxWRV9XRUlHSFRTW2MudmFsdmVdO1xuICAgIH1cblxuICAgIGxldCBzdW1UZW1wID0gMDtcbiAgICBsZXQgZnJvemVuQ290dGFnZTogQ290dGFnZVN0YXRlIHwgbnVsbCA9IG51bGw7XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb3R0YWdlcykge1xuICAgICAgY29uc3Qgc2hhcmUgPSB0b3RhbFdlaWdodCA+IDAgPyBWQUxWRV9XRUlHSFRTW2MudmFsdmVdIC8gdG90YWxXZWlnaHQgOiAwLjI1O1xuICAgICAgY29uc3QgYnJhbmNoTGVhayA9IHRoaXMuam9pbnRzLnNvbWUoKGopID0+IGoubGVha2luZyAmJiBqLmJyYW5jaENvdHRhZ2UgPT09IGMuaWQpO1xuICAgICAgY29uc3QgZGVsaXZlcnlFZmYgPSBicmFuY2hMZWFrID8gMC40OCA6IDEuMDtcbiAgICAgIGMuaGVhdEluS1cgPSB0b3RhbEhlYXRLVyAqIHNoYXJlICogZGVsaXZlcnlFZmY7XG5cbiAgICAgIC8vIEhlYXQgbG9zcyBzY2FsZXMgd2l0aCAoVF9pbnNpZGUgLSBUX291dHNpZGUpXG4gICAgICBjb25zdCBkZWx0YVQgPSBNYXRoLm1heCgwLCBjLnRlbXBDIC0gdGhpcy5hbWJpZW50VGVtcEMpO1xuICAgICAgY29uc3QgaGVhdExvc3NLVyA9IGRlbHRhVCAqIDAuNDQ7XG4gICAgICBjb25zdCBuZXRLVyA9IGMuaGVhdEluS1cgLSBoZWF0TG9zc0tXO1xuXG4gICAgICAvLyBUaGVybWFsIGluZXJ0aWEgb2YgTm9yZGljIHRpbWJlciBjb3R0YWdlXG4gICAgICBjLnRlbXBDID0gTWF0aC5tYXgoLTUsIE1hdGgubWluKDI4LCBjLnRlbXBDICsgbmV0S1cgKiAwLjA1NSAqIGNsYW1wZWREdCkpO1xuICAgICAgc3VtVGVtcCArPSBjLnRlbXBDO1xuXG4gICAgICBpZiAoYy50ZW1wQyA8IDMuNSkge1xuICAgICAgICBjLmZyZWV6ZVRpbWVyICs9IGNsYW1wZWREdDtcbiAgICAgICAgaWYgKGMuZnJlZXplVGltZXIgPj0gNi41KSB7XG4gICAgICAgICAgZnJvemVuQ290dGFnZSA9IGM7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGMuZnJlZXplVGltZXIgPSBNYXRoLm1heCgwLCBjLmZyZWV6ZVRpbWVyIC0gY2xhbXBlZER0ICogMS41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBhdmdUZW1wID0gc3VtVGVtcCAvIHRoaXMuY290dGFnZXMubGVuZ3RoO1xuICAgIGlmIChmcm96ZW5Db3R0YWdlIHx8IGF2Z1RlbXAgPCAyLjApIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZmFpbFJlYXNvbiA9IGZyb3plbkNvdHRhZ2VcbiAgICAgICAgPyBgJHtmcm96ZW5Db3R0YWdlLm5hbWV9IENvdHRhZ2UgZnJvemUgb3V0ISBSb3V0ZSB2YWx2ZXMgJiByZXBhaXIgbGVha3MgZmFzdGVyLmBcbiAgICAgICAgOiAnVmlsbGFnZSB0ZW1wZXJhdHVyZSBkcm9wcGVkIGJlbG93IGZyZWV6aW5nISc7XG4gICAgICBldmVudHMucHVzaCh7IHR5cGU6ICdnYW1lb3ZlcicsIG1lc3NhZ2U6IHRoaXMuZmFpbFJlYXNvbiB9KTtcbiAgICAgIHJldHVybiBldmVudHM7XG4gICAgfVxuXG4gICAgLy8gU2NvcmUgYWNjcnVhbCBmb3IgY296eSBjb3R0YWdlcyArIGhpZ2ggQ09QIGVmZmljaWVuY3lcbiAgICBjb25zdCB3YXJtQ291bnQgPSB0aGlzLmNvdHRhZ2VzLmZpbHRlcigoYykgPT4gYy50ZW1wQyA+PSAxNy41KS5sZW5ndGg7XG4gICAgY29uc3QgY29wQm9udXMgPSB0aGlzLnJlZ2ltZSA9PT0gJ2xhdGVudCcgPyAxLjUgOiAwLjU7XG4gICAgdGhpcy5zY29yZSArPSAod2FybUNvdW50ICogNC41ICogY29wQm9udXMpICogY2xhbXBlZER0O1xuXG4gICAgLy8gNy4gTWFpbnRlbmFuY2UgUm9ib3QgTW92ZW1lbnQgJiBKb2ludCBDbGFtcGluZ1xuICAgIHRoaXMudXBkYXRlUm9ib3QoY2xhbXBlZER0LCBpbnB1dFgsIGlucHV0WSwgZXZlbnRzKTtcblxuICAgIHJldHVybiBldmVudHM7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVJvYm90KGR0OiBudW1iZXIsIGlucHV0WDogbnVtYmVyLCBpbnB1dFk6IG51bWJlciwgZXZlbnRzOiBTaW1FdmVudFtdKTogdm9pZCB7XG4gICAgbGV0IHZ4ID0gaW5wdXRYO1xuICAgIGxldCB2eSA9IGlucHV0WTtcblxuICAgIGlmIChNYXRoLmh5cG90KHZ4LCB2eSkgPiAwLjA1KSB7XG4gICAgICAvLyBNYW51YWwga2V5Ym9hcmQvZ2FtZXBhZCBjYW5jZWxzIGNsaWNrIHRhcmdldFxuICAgICAgdGhpcy5yb2JvdC50YXJnZXRDb2wgPSBudWxsO1xuICAgICAgdGhpcy5yb2JvdC50YXJnZXRSb3cgPSBudWxsO1xuICAgICAgY29uc3QgbGVuID0gTWF0aC5oeXBvdCh2eCwgdnkpO1xuICAgICAgdnggLz0gbGVuO1xuICAgICAgdnkgLz0gbGVuO1xuICAgIH0gZWxzZSBpZiAodGhpcy5yb2JvdC50YXJnZXRDb2wgIT09IG51bGwgJiYgdGhpcy5yb2JvdC50YXJnZXRSb3cgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5yb2JvdC50YXJnZXRDb2wgLSB0aGlzLnJvYm90LmNvbDtcbiAgICAgIGNvbnN0IGR5ID0gdGhpcy5yb2JvdC50YXJnZXRSb3cgLSB0aGlzLnJvYm90LnJvdztcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICBpZiAoZGlzdCA8IDAuMTQpIHtcbiAgICAgICAgdGhpcy5yb2JvdC5jb2wgPSB0aGlzLnJvYm90LnRhcmdldENvbDtcbiAgICAgICAgdGhpcy5yb2JvdC5yb3cgPSB0aGlzLnJvYm90LnRhcmdldFJvdztcbiAgICAgICAgdGhpcy5yb2JvdC50YXJnZXRDb2wgPSBudWxsO1xuICAgICAgICB0aGlzLnJvYm90LnRhcmdldFJvdyA9IG51bGw7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB2eCA9IGR4IC8gZGlzdDtcbiAgICAgICAgdnkgPSBkeSAvIGRpc3Q7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgY2VsbEMgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihHUklEX0NPTFMgLSAxLCBNYXRoLnJvdW5kKHRoaXMucm9ib3QuY29sKSkpO1xuICAgIGNvbnN0IGNlbGxSID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oR1JJRF9ST1dTIC0gMSwgTWF0aC5yb3VuZCh0aGlzLnJvYm90LnJvdykpKTtcbiAgICBjb25zdCByb2NrID0gdGhpcy5yb2NrR3JpZFtjZWxsUl1bY2VsbENdO1xuICAgIGNvbnN0IHNwZWVkTXVsdCA9IHJvY2sgPT09ICdwaXBlJyA/IDEuMTggOiByb2NrID09PSAnc29mdCcgPyAwLjk1IDogMC40MjtcbiAgICBjb25zdCBiYXNlU3BlZWQgPSAzLjY7IC8vIGdyaWQgY2VsbHMgcGVyIHNlY29uZFxuXG4gICAgaWYgKE1hdGguYWJzKHZ4KSA+IDAuMDUpIHtcbiAgICAgIHRoaXMucm9ib3QuZmFjaW5nID0gdnggPj0gMCA/IDEgOiAtMTtcbiAgICB9XG5cbiAgICB0aGlzLnJvYm90LmNvbCA9IE1hdGgubWF4KDAuMzUsIE1hdGgubWluKEdSSURfQ09MUyAtIDAuMzUsIHRoaXMucm9ib3QuY29sICsgdnggKiBiYXNlU3BlZWQgKiBzcGVlZE11bHQgKiBkdCkpO1xuICAgIHRoaXMucm9ib3Qucm93ID0gTWF0aC5tYXgoMC4yNSwgTWF0aC5taW4oR1JJRF9ST1dTIC0gMC4yNSwgdGhpcy5yb2JvdC5yb3cgKyB2eSAqIGJhc2VTcGVlZCAqIHNwZWVkTXVsdCAqIGR0KSk7XG5cbiAgICAvLyBDaGVjayBwcm94aW1pdHkgdG8gbGVha2luZyBqb2ludHMgZm9yIGF1dG9tYXRpYyBjbGFtcGluZ1xuICAgIGxldCBjbGFtcGluZ0lkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGogb2YgdGhpcy5qb2ludHMpIHtcbiAgICAgIGlmICghai5sZWFraW5nKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KHRoaXMucm9ib3QuY29sIC0gai5jb2wsIHRoaXMucm9ib3Qucm93IC0gai5yb3cpO1xuICAgICAgaWYgKGRpc3QgPCAwLjg1KSB7XG4gICAgICAgIGNsYW1waW5nSWQgPSBqLmlkO1xuICAgICAgICBqLnJlcGFpclByb2dyZXNzICs9IGR0IC8gMS4xNTtcbiAgICAgICAgaWYgKGoucmVwYWlyUHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICAgIGoubGVha2luZyA9IGZhbHNlO1xuICAgICAgICAgIGoucmVwYWlyUHJvZ3Jlc3MgPSAwO1xuICAgICAgICAgIHRoaXMubGVha3NSZXBhaXJlZCsrO1xuICAgICAgICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgICAgICAgIHRoaXMud2VhciA9IE1hdGgubWF4KDAsIHRoaXMud2VhciAtIDgpO1xuICAgICAgICAgIHRoaXMucHJlc3N1cmUgPSBNYXRoLm1pbigxLjAsIHRoaXMucHJlc3N1cmUgKyAwLjE4KTtcbiAgICAgICAgICBldmVudHMucHVzaCh7XG4gICAgICAgICAgICB0eXBlOiAncmVwYWlyJyxcbiAgICAgICAgICAgIG1lc3NhZ2U6IGAke2oubGFiZWx9IENMQU1QRUQhICsyNTBgLFxuICAgICAgICAgICAgam9pbnRJZDogai5pZCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBpZiAodGhpcy5yb2JvdC5zb25hclJldmVhbFRpbWVyID4gMCkge1xuICAgICAgICAgICAgdGhpcy5yZWNvbXB1dGVTb25hclBhdGgoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMucm9ib3QuY2xhbXBpbmdKb2ludElkID0gY2xhbXBpbmdJZDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTbmFwc2hvdCgpOiBTaW1TbmFwc2hvdCB7XG4gICAgY29uc3QgYXZnQ290dGFnZVRlbXBDID1cbiAgICAgIHRoaXMuY290dGFnZXMucmVkdWNlKChhY2MsIGMpID0+IGFjYyArIGMudGVtcEMsIDApIC8gTWF0aC5tYXgoMSwgdGhpcy5jb3R0YWdlcy5sZW5ndGgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgZGF5OiB0aGlzLmRheSxcbiAgICAgIG1heERheXM6IE1BWF9EQVlTLFxuICAgICAgZGF5UHJvZ3Jlc3M6IHRoaXMuZGF5UHJvZ3Jlc3MsXG4gICAgICBlbGFwc2VkOiB0aGlzLmVsYXBzZWQsXG4gICAgICBhbWJpZW50VGVtcEM6IHRoaXMuYW1iaWVudFRlbXBDLFxuICAgICAgd2VhdGhlckxhYmVsOiB0aGlzLndlYXRoZXJMYWJlbCxcbiAgICAgIGNvbGRTbmFwQWN0aXZlOiB0aGlzLmNvbGRTbmFwQWN0aXZlLFxuICAgICAgcHVtcEZsb3c6IHRoaXMucHVtcEZsb3csXG4gICAgICBvdmVyY2xvY2s6IHRoaXMub3ZlcmNsb2NrLFxuICAgICAgcHJlc3N1cmU6IHRoaXMucHJlc3N1cmUsXG4gICAgICBjb3A6IHRoaXMuY29wLFxuICAgICAgcmVnaW1lOiB0aGlzLnJlZ2ltZSxcbiAgICAgIGdyaWRMb2FkS1c6IHRoaXMuZ3JpZExvYWRLVyxcbiAgICAgIHJlbmV3YWJsZUNhcEtXOiB0aGlzLnJlbmV3YWJsZUNhcEtXLFxuICAgICAgZ3JpZFN0cmVzczogdGhpcy5ncmlkU3RyZXNzLFxuICAgICAgd2VhcjogdGhpcy53ZWFyLFxuICAgICAgYXZnQ290dGFnZVRlbXBDLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5zY29yZSksXG4gICAgICBsZWFrc1JlcGFpcmVkOiB0aGlzLmxlYWtzUmVwYWlyZWQsXG4gICAgICBhY3RpdmVMZWFrczogdGhpcy5qb2ludHMuZmlsdGVyKChqKSA9PiBqLmxlYWtpbmcpLmxlbmd0aCxcbiAgICAgIGZhaWxSZWFzb246IHRoaXMuZmFpbFJlYXNvbixcbiAgICAgIGF2Z0NvcEFjY3VtOiB0aGlzLmF2Z0NvcEFjY3VtLFxuICAgIH07XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFVQSxPQUFDLFdBQVc7QUFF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QUFFLE9BQU8sS0FDVCxFQUFFLE9BQU8sS0FDVCxFQUFFLE9BQU87QUFDWCxnQkFBVSxlQUFlLFlBQVksQ0FBQztBQUN0QyxVQUFJLFVBQVU7QUFDWixjQUFNLElBQUksS0FBSyxTQUFTO0FBQ3hCLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUk7QUFDRixVQUFJLFNBQVMsT0FBTyxPQUFPO0FBQ3pCLGNBQU0sUUFBUSxLQUFLO0FBQUEsVUFDakIsU0FBUyxNQUFNO0FBQUEsVUFDZixJQUFJLFFBQWMsQ0FBQyxZQUFZLFdBQVcsU0FBUyxHQUFHLENBQUM7QUFBQSxRQUN6RCxDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFFQSxVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBQSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFVBQVUsQ0FBQyxTQUFzQjtBQUMvQix5Q0FBK0IsSUFBSTtBQUNuQyxnQkFBTSxTQUFTLEtBQUs7QUFDcEIsY0FBSSxRQUFRO0FBQ1YsbUJBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsZ0JBQUUsZUFBZTtBQUFBLFlBQ25CLENBQUM7QUFBQSxVQUNIO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxTQUFTO0FBQUEsSUFDbkI7QUFFQSxRQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBQUEsRUFDeEI7QUFFQSxPQUFLOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
