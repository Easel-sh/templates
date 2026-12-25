#!/usr/bin/env node
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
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

// node_modules/semver/internal/constants.js
var require_constants = __commonJS({
  "node_modules/semver/internal/constants.js"(exports, module) {
    "use strict";
    var SEMVER_SPEC_VERSION = "2.0.0";
    var MAX_LENGTH = 256;
    var MAX_SAFE_INTEGER = Number.MAX_SAFE_INTEGER || /* istanbul ignore next */
    9007199254740991;
    var MAX_SAFE_COMPONENT_LENGTH = 16;
    var MAX_SAFE_BUILD_LENGTH = MAX_LENGTH - 6;
    var WHITESPACE_CHARACTERS = [
      "	",
      "\n",
      "\v",
      "\f",
      "\r",
      " ",
      "\xA0",
      "\u1680",
      "\u2000",
      "\u2001",
      "\u2002",
      "\u2003",
      "\u2004",
      "\u2005",
      "\u2006",
      "\u2007",
      "\u2008",
      "\u2009",
      "\u200A",
      "\u2028",
      "\u2029",
      "\u202F",
      "\u205F",
      "\u3000",
      "\uFEFF"
    ];
    var RELEASE_TYPES = [
      "major",
      "premajor",
      "minor",
      "preminor",
      "patch",
      "prepatch",
      "prerelease"
    ];
    module.exports = {
      MAX_LENGTH,
      MAX_SAFE_COMPONENT_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      MAX_SAFE_INTEGER,
      WHITESPACE_CHARACTERS,
      RELEASE_TYPES,
      SEMVER_SPEC_VERSION,
      FLAG_INCLUDE_PRERELEASE: 1,
      FLAG_LOOSE: 2
    };
  }
});

// node_modules/semver/internal/debug.js
var require_debug = __commonJS({
  "node_modules/semver/internal/debug.js"(exports, module) {
    "use strict";
    var debug = typeof process === "object" && process.env && process.env.NODE_DEBUG && /\bsemver\b/i.test(process.env.NODE_DEBUG) ? (...args) => console.error("SEMVER", ...args) : () => {
    };
    module.exports = debug;
  }
});

// node_modules/semver/internal/re.js
var require_re = __commonJS({
  "node_modules/semver/internal/re.js"(exports, module) {
    "use strict";
    var {
      MAX_SAFE_COMPONENT_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      MAX_LENGTH
    } = require_constants();
    var debug = require_debug();
    exports = module.exports = {};
    var re = exports.re = [];
    var safeRe = exports.safeRe = [];
    var src = exports.src = [];
    var safeSrc = exports.safeSrc = [];
    var t = exports.t = {};
    var R = 0;
    var LETTERDASHNUMBER = "[a-zA-Z0-9-]";
    var safeRegexReplacements = [
      ["\\s", 1],
      ["\\d", MAX_LENGTH],
      [LETTERDASHNUMBER, MAX_SAFE_BUILD_LENGTH]
    ];
    var makeSafeRegex = (value) => {
      for (const [token, max] of safeRegexReplacements) {
        value = value.split(`${token}*`).join(`${token}{0,${max}}`).split(`${token}+`).join(`${token}{1,${max}}`);
      }
      return value;
    };
    var createToken = (name, value, isGlobal) => {
      const safe = makeSafeRegex(value);
      const index = R++;
      debug(name, index, value);
      t[name] = index;
      src[index] = value;
      safeSrc[index] = safe;
      re[index] = new RegExp(value, isGlobal ? "g" : void 0);
      safeRe[index] = new RegExp(safe, isGlobal ? "g" : void 0);
    };
    createToken("NUMERICIDENTIFIER", "0|[1-9]\\d*");
    createToken("NUMERICIDENTIFIERLOOSE", "\\d+");
    createToken("NONNUMERICIDENTIFIER", `\\d*[a-zA-Z-]${LETTERDASHNUMBER}*`);
    createToken("MAINVERSION", `(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})\\.(${src[t.NUMERICIDENTIFIER]})`);
    createToken("MAINVERSIONLOOSE", `(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})\\.(${src[t.NUMERICIDENTIFIERLOOSE]})`);
    createToken("PRERELEASEIDENTIFIER", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIER]})`);
    createToken("PRERELEASEIDENTIFIERLOOSE", `(?:${src[t.NONNUMERICIDENTIFIER]}|${src[t.NUMERICIDENTIFIERLOOSE]})`);
    createToken("PRERELEASE", `(?:-(${src[t.PRERELEASEIDENTIFIER]}(?:\\.${src[t.PRERELEASEIDENTIFIER]})*))`);
    createToken("PRERELEASELOOSE", `(?:-?(${src[t.PRERELEASEIDENTIFIERLOOSE]}(?:\\.${src[t.PRERELEASEIDENTIFIERLOOSE]})*))`);
    createToken("BUILDIDENTIFIER", `${LETTERDASHNUMBER}+`);
    createToken("BUILD", `(?:\\+(${src[t.BUILDIDENTIFIER]}(?:\\.${src[t.BUILDIDENTIFIER]})*))`);
    createToken("FULLPLAIN", `v?${src[t.MAINVERSION]}${src[t.PRERELEASE]}?${src[t.BUILD]}?`);
    createToken("FULL", `^${src[t.FULLPLAIN]}$`);
    createToken("LOOSEPLAIN", `[v=\\s]*${src[t.MAINVERSIONLOOSE]}${src[t.PRERELEASELOOSE]}?${src[t.BUILD]}?`);
    createToken("LOOSE", `^${src[t.LOOSEPLAIN]}$`);
    createToken("GTLT", "((?:<|>)?=?)");
    createToken("XRANGEIDENTIFIERLOOSE", `${src[t.NUMERICIDENTIFIERLOOSE]}|x|X|\\*`);
    createToken("XRANGEIDENTIFIER", `${src[t.NUMERICIDENTIFIER]}|x|X|\\*`);
    createToken("XRANGEPLAIN", `[v=\\s]*(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:\\.(${src[t.XRANGEIDENTIFIER]})(?:${src[t.PRERELEASE]})?${src[t.BUILD]}?)?)?`);
    createToken("XRANGEPLAINLOOSE", `[v=\\s]*(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:\\.(${src[t.XRANGEIDENTIFIERLOOSE]})(?:${src[t.PRERELEASELOOSE]})?${src[t.BUILD]}?)?)?`);
    createToken("XRANGE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAIN]}$`);
    createToken("XRANGELOOSE", `^${src[t.GTLT]}\\s*${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("COERCEPLAIN", `${"(^|[^\\d])(\\d{1,"}${MAX_SAFE_COMPONENT_LENGTH}})(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?(?:\\.(\\d{1,${MAX_SAFE_COMPONENT_LENGTH}}))?`);
    createToken("COERCE", `${src[t.COERCEPLAIN]}(?:$|[^\\d])`);
    createToken("COERCEFULL", src[t.COERCEPLAIN] + `(?:${src[t.PRERELEASE]})?(?:${src[t.BUILD]})?(?:$|[^\\d])`);
    createToken("COERCERTL", src[t.COERCE], true);
    createToken("COERCERTLFULL", src[t.COERCEFULL], true);
    createToken("LONETILDE", "(?:~>?)");
    createToken("TILDETRIM", `(\\s*)${src[t.LONETILDE]}\\s+`, true);
    exports.tildeTrimReplace = "$1~";
    createToken("TILDE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAIN]}$`);
    createToken("TILDELOOSE", `^${src[t.LONETILDE]}${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("LONECARET", "(?:\\^)");
    createToken("CARETTRIM", `(\\s*)${src[t.LONECARET]}\\s+`, true);
    exports.caretTrimReplace = "$1^";
    createToken("CARET", `^${src[t.LONECARET]}${src[t.XRANGEPLAIN]}$`);
    createToken("CARETLOOSE", `^${src[t.LONECARET]}${src[t.XRANGEPLAINLOOSE]}$`);
    createToken("COMPARATORLOOSE", `^${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]})$|^$`);
    createToken("COMPARATOR", `^${src[t.GTLT]}\\s*(${src[t.FULLPLAIN]})$|^$`);
    createToken("COMPARATORTRIM", `(\\s*)${src[t.GTLT]}\\s*(${src[t.LOOSEPLAIN]}|${src[t.XRANGEPLAIN]})`, true);
    exports.comparatorTrimReplace = "$1$2$3";
    createToken("HYPHENRANGE", `^\\s*(${src[t.XRANGEPLAIN]})\\s+-\\s+(${src[t.XRANGEPLAIN]})\\s*$`);
    createToken("HYPHENRANGELOOSE", `^\\s*(${src[t.XRANGEPLAINLOOSE]})\\s+-\\s+(${src[t.XRANGEPLAINLOOSE]})\\s*$`);
    createToken("STAR", "(<|>)?=?\\s*\\*");
    createToken("GTE0", "^\\s*>=\\s*0\\.0\\.0\\s*$");
    createToken("GTE0PRE", "^\\s*>=\\s*0\\.0\\.0-0\\s*$");
  }
});

// node_modules/semver/internal/parse-options.js
var require_parse_options = __commonJS({
  "node_modules/semver/internal/parse-options.js"(exports, module) {
    "use strict";
    var looseOption = Object.freeze({ loose: true });
    var emptyOpts = Object.freeze({});
    var parseOptions = (options) => {
      if (!options) {
        return emptyOpts;
      }
      if (typeof options !== "object") {
        return looseOption;
      }
      return options;
    };
    module.exports = parseOptions;
  }
});

// node_modules/semver/internal/identifiers.js
var require_identifiers = __commonJS({
  "node_modules/semver/internal/identifiers.js"(exports, module) {
    "use strict";
    var numeric = /^[0-9]+$/;
    var compareIdentifiers = (a, b) => {
      if (typeof a === "number" && typeof b === "number") {
        return a === b ? 0 : a < b ? -1 : 1;
      }
      const anum = numeric.test(a);
      const bnum = numeric.test(b);
      if (anum && bnum) {
        a = +a;
        b = +b;
      }
      return a === b ? 0 : anum && !bnum ? -1 : bnum && !anum ? 1 : a < b ? -1 : 1;
    };
    var rcompareIdentifiers = (a, b) => compareIdentifiers(b, a);
    module.exports = {
      compareIdentifiers,
      rcompareIdentifiers
    };
  }
});

// node_modules/semver/classes/semver.js
var require_semver = __commonJS({
  "node_modules/semver/classes/semver.js"(exports, module) {
    "use strict";
    var debug = require_debug();
    var { MAX_LENGTH, MAX_SAFE_INTEGER } = require_constants();
    var { safeRe: re, t } = require_re();
    var parseOptions = require_parse_options();
    var { compareIdentifiers } = require_identifiers();
    var isPrereleaseIdentifier = (prerelease, identifier) => {
      const identifiers = identifier.split(".");
      if (identifiers.length > prerelease.length) {
        return false;
      }
      for (let i = 0; i < identifiers.length; i++) {
        if (compareIdentifiers(prerelease[i], identifiers[i]) !== 0) {
          return false;
        }
      }
      return true;
    };
    var SemVer = class _SemVer {
      constructor(version, options) {
        options = parseOptions(options);
        if (version instanceof _SemVer) {
          if (version.loose === !!options.loose && version.includePrerelease === !!options.includePrerelease) {
            return version;
          } else {
            version = version.version;
          }
        } else if (typeof version !== "string") {
          throw new TypeError(`Invalid version. Must be a string. Got type "${typeof version}".`);
        }
        if (version.length > MAX_LENGTH) {
          throw new TypeError(
            `version is longer than ${MAX_LENGTH} characters`
          );
        }
        debug("SemVer", version, options);
        this.options = options;
        this.loose = !!options.loose;
        this.includePrerelease = !!options.includePrerelease;
        const m = version.trim().match(options.loose ? re[t.LOOSE] : re[t.FULL]);
        if (!m) {
          throw new TypeError(`Invalid Version: ${version}`);
        }
        this.raw = version;
        this.major = +m[1];
        this.minor = +m[2];
        this.patch = +m[3];
        if (this.major > MAX_SAFE_INTEGER || this.major < 0) {
          throw new TypeError("Invalid major version");
        }
        if (this.minor > MAX_SAFE_INTEGER || this.minor < 0) {
          throw new TypeError("Invalid minor version");
        }
        if (this.patch > MAX_SAFE_INTEGER || this.patch < 0) {
          throw new TypeError("Invalid patch version");
        }
        if (!m[4]) {
          this.prerelease = [];
        } else {
          this.prerelease = m[4].split(".").map((id) => {
            if (/^[0-9]+$/.test(id)) {
              const num = +id;
              if (num >= 0 && num < MAX_SAFE_INTEGER) {
                return num;
              }
            }
            return id;
          });
        }
        this.build = m[5] ? m[5].split(".") : [];
        this.format();
      }
      format() {
        this.version = `${this.major}.${this.minor}.${this.patch}`;
        if (this.prerelease.length) {
          this.version += `-${this.prerelease.join(".")}`;
        }
        return this.version;
      }
      toString() {
        return this.version;
      }
      compare(other) {
        debug("SemVer.compare", this.version, this.options, other);
        if (!(other instanceof _SemVer)) {
          if (typeof other === "string" && other === this.version) {
            return 0;
          }
          other = new _SemVer(other, this.options);
        }
        if (other.version === this.version) {
          return 0;
        }
        return this.compareMain(other) || this.comparePre(other);
      }
      compareMain(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        if (this.major < other.major) {
          return -1;
        }
        if (this.major > other.major) {
          return 1;
        }
        if (this.minor < other.minor) {
          return -1;
        }
        if (this.minor > other.minor) {
          return 1;
        }
        if (this.patch < other.patch) {
          return -1;
        }
        if (this.patch > other.patch) {
          return 1;
        }
        return 0;
      }
      comparePre(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        if (this.prerelease.length && !other.prerelease.length) {
          return -1;
        } else if (!this.prerelease.length && other.prerelease.length) {
          return 1;
        } else if (!this.prerelease.length && !other.prerelease.length) {
          return 0;
        }
        let i = 0;
        do {
          const a = this.prerelease[i];
          const b = other.prerelease[i];
          debug("prerelease compare", i, a, b);
          if (a === void 0 && b === void 0) {
            return 0;
          } else if (b === void 0) {
            return 1;
          } else if (a === void 0) {
            return -1;
          } else if (a === b) {
            continue;
          } else {
            return compareIdentifiers(a, b);
          }
        } while (++i);
      }
      compareBuild(other) {
        if (!(other instanceof _SemVer)) {
          other = new _SemVer(other, this.options);
        }
        let i = 0;
        do {
          const a = this.build[i];
          const b = other.build[i];
          debug("build compare", i, a, b);
          if (a === void 0 && b === void 0) {
            return 0;
          } else if (b === void 0) {
            return 1;
          } else if (a === void 0) {
            return -1;
          } else if (a === b) {
            continue;
          } else {
            return compareIdentifiers(a, b);
          }
        } while (++i);
      }
      // preminor will bump the version up to the next minor release, and immediately
      // down to pre-release. premajor and prepatch work the same way.
      inc(release, identifier, identifierBase) {
        if (release.startsWith("pre")) {
          if (!identifier && identifierBase === false) {
            throw new Error("invalid increment argument: identifier is empty");
          }
          if (identifier) {
            const match = `-${identifier}`.match(this.options.loose ? re[t.PRERELEASELOOSE] : re[t.PRERELEASE]);
            if (!match || match[1] !== identifier) {
              throw new Error(`invalid identifier: ${identifier}`);
            }
          }
        }
        switch (release) {
          case "premajor":
            this.prerelease.length = 0;
            this.patch = 0;
            this.minor = 0;
            this.major++;
            this.inc("pre", identifier, identifierBase);
            break;
          case "preminor":
            this.prerelease.length = 0;
            this.patch = 0;
            this.minor++;
            this.inc("pre", identifier, identifierBase);
            break;
          case "prepatch":
            this.prerelease.length = 0;
            this.inc("patch", identifier, identifierBase);
            this.inc("pre", identifier, identifierBase);
            break;
          // If the input is a non-prerelease version, this acts the same as
          // prepatch.
          case "prerelease":
            if (this.prerelease.length === 0) {
              this.inc("patch", identifier, identifierBase);
            }
            this.inc("pre", identifier, identifierBase);
            break;
          case "release":
            if (this.prerelease.length === 0) {
              throw new Error(`version ${this.raw} is not a prerelease`);
            }
            this.prerelease.length = 0;
            break;
          case "major":
            if (this.minor !== 0 || this.patch !== 0 || this.prerelease.length === 0) {
              this.major++;
            }
            this.minor = 0;
            this.patch = 0;
            this.prerelease = [];
            break;
          case "minor":
            if (this.patch !== 0 || this.prerelease.length === 0) {
              this.minor++;
            }
            this.patch = 0;
            this.prerelease = [];
            break;
          case "patch":
            if (this.prerelease.length === 0) {
              this.patch++;
            }
            this.prerelease = [];
            break;
          // This probably shouldn't be used publicly.
          // 1.0.0 'pre' would become 1.0.0-0 which is the wrong direction.
          case "pre": {
            const base = Number(identifierBase) ? 1 : 0;
            if (this.prerelease.length === 0) {
              this.prerelease = [base];
            } else {
              let i = this.prerelease.length;
              while (--i >= 0) {
                if (typeof this.prerelease[i] === "number") {
                  this.prerelease[i]++;
                  i = -2;
                }
              }
              if (i === -1) {
                if (identifier === this.prerelease.join(".") && identifierBase === false) {
                  throw new Error("invalid increment argument: identifier already exists");
                }
                this.prerelease.push(base);
              }
            }
            if (identifier) {
              let prerelease = [identifier, base];
              if (identifierBase === false) {
                prerelease = [identifier];
              }
              if (isPrereleaseIdentifier(this.prerelease, identifier)) {
                const prereleaseBase = this.prerelease[identifier.split(".").length];
                if (isNaN(prereleaseBase)) {
                  this.prerelease = prerelease;
                }
              } else {
                this.prerelease = prerelease;
              }
            }
            break;
          }
          default:
            throw new Error(`invalid increment argument: ${release}`);
        }
        this.raw = this.format();
        if (this.build.length) {
          this.raw += `+${this.build.join(".")}`;
        }
        return this;
      }
    };
    module.exports = SemVer;
  }
});

// node_modules/semver/functions/parse.js
var require_parse = __commonJS({
  "node_modules/semver/functions/parse.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var parse = (version, options, throwErrors = false) => {
      if (version instanceof SemVer) {
        return version;
      }
      try {
        return new SemVer(version, options);
      } catch (er) {
        if (!throwErrors) {
          return null;
        }
        throw er;
      }
    };
    module.exports = parse;
  }
});

// node_modules/semver/functions/valid.js
var require_valid = __commonJS({
  "node_modules/semver/functions/valid.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var valid = (version, options) => {
      const v = parse(version, options);
      return v ? v.version : null;
    };
    module.exports = valid;
  }
});

// node_modules/semver/functions/clean.js
var require_clean = __commonJS({
  "node_modules/semver/functions/clean.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var clean = (version, options) => {
      const s = parse(version.trim().replace(/^[=v]+/, ""), options);
      return s ? s.version : null;
    };
    module.exports = clean;
  }
});

// node_modules/semver/functions/inc.js
var require_inc = __commonJS({
  "node_modules/semver/functions/inc.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var inc = (version, release, options, identifier, identifierBase) => {
      if (typeof options === "string") {
        identifierBase = identifier;
        identifier = options;
        options = void 0;
      }
      try {
        return new SemVer(
          version instanceof SemVer ? version.version : version,
          options
        ).inc(release, identifier, identifierBase).version;
      } catch (er) {
        return null;
      }
    };
    module.exports = inc;
  }
});

// node_modules/semver/functions/diff.js
var require_diff = __commonJS({
  "node_modules/semver/functions/diff.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var diff = (version1, version2) => {
      const v1 = parse(version1, null, true);
      const v2 = parse(version2, null, true);
      const comparison = v1.compare(v2);
      if (comparison === 0) {
        return null;
      }
      const v1Higher = comparison > 0;
      const highVersion = v1Higher ? v1 : v2;
      const lowVersion = v1Higher ? v2 : v1;
      const highHasPre = !!highVersion.prerelease.length;
      const lowHasPre = !!lowVersion.prerelease.length;
      if (lowHasPre && !highHasPre) {
        if (!lowVersion.patch && !lowVersion.minor) {
          return "major";
        }
        if (lowVersion.compareMain(highVersion) === 0) {
          if (lowVersion.minor && !lowVersion.patch) {
            return "minor";
          }
          return "patch";
        }
      }
      const prefix = highHasPre ? "pre" : "";
      if (v1.major !== v2.major) {
        return prefix + "major";
      }
      if (v1.minor !== v2.minor) {
        return prefix + "minor";
      }
      if (v1.patch !== v2.patch) {
        return prefix + "patch";
      }
      return "prerelease";
    };
    module.exports = diff;
  }
});

// node_modules/semver/functions/major.js
var require_major = __commonJS({
  "node_modules/semver/functions/major.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var major = (a, loose) => new SemVer(a, loose).major;
    module.exports = major;
  }
});

// node_modules/semver/functions/minor.js
var require_minor = __commonJS({
  "node_modules/semver/functions/minor.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var minor = (a, loose) => new SemVer(a, loose).minor;
    module.exports = minor;
  }
});

// node_modules/semver/functions/patch.js
var require_patch = __commonJS({
  "node_modules/semver/functions/patch.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var patch = (a, loose) => new SemVer(a, loose).patch;
    module.exports = patch;
  }
});

// node_modules/semver/functions/prerelease.js
var require_prerelease = __commonJS({
  "node_modules/semver/functions/prerelease.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var prerelease = (version, options) => {
      const parsed = parse(version, options);
      return parsed && parsed.prerelease.length ? parsed.prerelease : null;
    };
    module.exports = prerelease;
  }
});

// node_modules/semver/functions/compare.js
var require_compare = __commonJS({
  "node_modules/semver/functions/compare.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var compare = (a, b, loose) => new SemVer(a, loose).compare(new SemVer(b, loose));
    module.exports = compare;
  }
});

// node_modules/semver/functions/rcompare.js
var require_rcompare = __commonJS({
  "node_modules/semver/functions/rcompare.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var rcompare = (a, b, loose) => compare(b, a, loose);
    module.exports = rcompare;
  }
});

// node_modules/semver/functions/compare-loose.js
var require_compare_loose = __commonJS({
  "node_modules/semver/functions/compare-loose.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var compareLoose = (a, b) => compare(a, b, true);
    module.exports = compareLoose;
  }
});

// node_modules/semver/functions/compare-build.js
var require_compare_build = __commonJS({
  "node_modules/semver/functions/compare-build.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var compareBuild = (a, b, loose) => {
      const versionA = new SemVer(a, loose);
      const versionB = new SemVer(b, loose);
      return versionA.compare(versionB) || versionA.compareBuild(versionB);
    };
    module.exports = compareBuild;
  }
});

// node_modules/semver/functions/sort.js
var require_sort = __commonJS({
  "node_modules/semver/functions/sort.js"(exports, module) {
    "use strict";
    var compareBuild = require_compare_build();
    var sort = (list, loose) => list.sort((a, b) => compareBuild(a, b, loose));
    module.exports = sort;
  }
});

// node_modules/semver/functions/rsort.js
var require_rsort = __commonJS({
  "node_modules/semver/functions/rsort.js"(exports, module) {
    "use strict";
    var compareBuild = require_compare_build();
    var rsort = (list, loose) => list.sort((a, b) => compareBuild(b, a, loose));
    module.exports = rsort;
  }
});

// node_modules/semver/functions/gt.js
var require_gt = __commonJS({
  "node_modules/semver/functions/gt.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var gt = (a, b, loose) => compare(a, b, loose) > 0;
    module.exports = gt;
  }
});

// node_modules/semver/functions/lt.js
var require_lt = __commonJS({
  "node_modules/semver/functions/lt.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var lt = (a, b, loose) => compare(a, b, loose) < 0;
    module.exports = lt;
  }
});

// node_modules/semver/functions/eq.js
var require_eq = __commonJS({
  "node_modules/semver/functions/eq.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var eq = (a, b, loose) => compare(a, b, loose) === 0;
    module.exports = eq;
  }
});

// node_modules/semver/functions/neq.js
var require_neq = __commonJS({
  "node_modules/semver/functions/neq.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var neq = (a, b, loose) => compare(a, b, loose) !== 0;
    module.exports = neq;
  }
});

// node_modules/semver/functions/gte.js
var require_gte = __commonJS({
  "node_modules/semver/functions/gte.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var gte = (a, b, loose) => compare(a, b, loose) >= 0;
    module.exports = gte;
  }
});

// node_modules/semver/functions/lte.js
var require_lte = __commonJS({
  "node_modules/semver/functions/lte.js"(exports, module) {
    "use strict";
    var compare = require_compare();
    var lte = (a, b, loose) => compare(a, b, loose) <= 0;
    module.exports = lte;
  }
});

// node_modules/semver/functions/cmp.js
var require_cmp = __commonJS({
  "node_modules/semver/functions/cmp.js"(exports, module) {
    "use strict";
    var eq = require_eq();
    var neq = require_neq();
    var gt = require_gt();
    var gte = require_gte();
    var lt = require_lt();
    var lte = require_lte();
    var cmp = (a, op, b, loose) => {
      switch (op) {
        case "===":
          if (typeof a === "object") {
            a = a.version;
          }
          if (typeof b === "object") {
            b = b.version;
          }
          return a === b;
        case "!==":
          if (typeof a === "object") {
            a = a.version;
          }
          if (typeof b === "object") {
            b = b.version;
          }
          return a !== b;
        case "":
        case "=":
        case "==":
          return eq(a, b, loose);
        case "!=":
          return neq(a, b, loose);
        case ">":
          return gt(a, b, loose);
        case ">=":
          return gte(a, b, loose);
        case "<":
          return lt(a, b, loose);
        case "<=":
          return lte(a, b, loose);
        default:
          throw new TypeError(`Invalid operator: ${op}`);
      }
    };
    module.exports = cmp;
  }
});

// node_modules/semver/functions/coerce.js
var require_coerce = __commonJS({
  "node_modules/semver/functions/coerce.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var parse = require_parse();
    var { safeRe: re, t } = require_re();
    var coerce = (version, options) => {
      if (version instanceof SemVer) {
        return version;
      }
      if (typeof version === "number") {
        version = String(version);
      }
      if (typeof version !== "string") {
        return null;
      }
      options = options || {};
      let match = null;
      if (!options.rtl) {
        match = version.match(options.includePrerelease ? re[t.COERCEFULL] : re[t.COERCE]);
      } else {
        const coerceRtlRegex = options.includePrerelease ? re[t.COERCERTLFULL] : re[t.COERCERTL];
        let next;
        while ((next = coerceRtlRegex.exec(version)) && (!match || match.index + match[0].length !== version.length)) {
          if (!match || next.index + next[0].length !== match.index + match[0].length) {
            match = next;
          }
          coerceRtlRegex.lastIndex = next.index + next[1].length + next[2].length;
        }
        coerceRtlRegex.lastIndex = -1;
      }
      if (match === null) {
        return null;
      }
      const major = match[2];
      const minor = match[3] || "0";
      const patch = match[4] || "0";
      const prerelease = options.includePrerelease && match[5] ? `-${match[5]}` : "";
      const build = options.includePrerelease && match[6] ? `+${match[6]}` : "";
      return parse(`${major}.${minor}.${patch}${prerelease}${build}`, options);
    };
    module.exports = coerce;
  }
});

// node_modules/semver/functions/truncate.js
var require_truncate = __commonJS({
  "node_modules/semver/functions/truncate.js"(exports, module) {
    "use strict";
    var parse = require_parse();
    var constants = require_constants();
    var SemVer = require_semver();
    var truncate = (version, truncation, options) => {
      if (!constants.RELEASE_TYPES.includes(truncation)) {
        return null;
      }
      const clonedVersion = cloneInputVersion(version, options);
      return clonedVersion && doTruncation(clonedVersion, truncation);
    };
    var cloneInputVersion = (version, options) => {
      const versionStringToParse = version instanceof SemVer ? version.version : version;
      return parse(versionStringToParse, options);
    };
    var doTruncation = (version, truncation) => {
      if (isPrerelease(truncation)) {
        return version.version;
      }
      version.prerelease = [];
      switch (truncation) {
        case "major":
          version.minor = 0;
          version.patch = 0;
          break;
        case "minor":
          version.patch = 0;
          break;
      }
      return version.format();
    };
    var isPrerelease = (type) => {
      return type.startsWith("pre");
    };
    module.exports = truncate;
  }
});

// node_modules/semver/internal/lrucache.js
var require_lrucache = __commonJS({
  "node_modules/semver/internal/lrucache.js"(exports, module) {
    "use strict";
    var LRUCache = class {
      constructor() {
        this.max = 1e3;
        this.map = /* @__PURE__ */ new Map();
      }
      get(key) {
        const value = this.map.get(key);
        if (value === void 0) {
          return void 0;
        } else {
          this.map.delete(key);
          this.map.set(key, value);
          return value;
        }
      }
      delete(key) {
        return this.map.delete(key);
      }
      set(key, value) {
        const deleted = this.delete(key);
        if (!deleted && value !== void 0) {
          if (this.map.size >= this.max) {
            const firstKey = this.map.keys().next().value;
            this.delete(firstKey);
          }
          this.map.set(key, value);
        }
        return this;
      }
    };
    module.exports = LRUCache;
  }
});

// node_modules/semver/internal/trim-comparator-whitespace.js
var require_trim_comparator_whitespace = __commonJS({
  "node_modules/semver/internal/trim-comparator-whitespace.js"(exports, module) {
    "use strict";
    var {
      MAX_LENGTH,
      MAX_SAFE_BUILD_LENGTH,
      WHITESPACE_CHARACTERS
    } = require_constants();
    var whitespace = new Uint8Array(65536);
    for (const char of WHITESPACE_CHARACTERS) {
      whitespace[char.charCodeAt(0)] = 1;
    }
    var isWhitespace = (char) => char !== void 0 && whitespace[char.charCodeAt(0)] === 1;
    var isVersionPrefix = (char) => char === "v" || char === "=" || isWhitespace(char);
    var isDigit = (char) => char !== void 0 && char >= "0" && char <= "9";
    var isLetter = (char) => char !== void 0 && (char >= "a" && char <= "z" || char >= "A" && char <= "Z");
    var isIdentifierCharacter = (char) => isDigit(char) || isLetter(char) || char === "-";
    var isVersionStart = (char) => isDigit(char) || char === "x" || char === "X" || char === "*";
    var findDigitsEndIndex = (range, start, limit, digitRuns) => {
      if (!isDigit(range[start])) {
        return start;
      }
      if (start >= digitRuns.start && start < digitRuns.end) {
        return Math.min(start + limit, digitRuns.end);
      }
      if (start >= digitRuns.previousStart && start < digitRuns.previousEnd) {
        return Math.min(start + limit, digitRuns.previousEnd);
      }
      let end = start + 1;
      while (isDigit(range[end])) {
        end++;
      }
      digitRuns.previousStart = digitRuns.start;
      digitRuns.previousEnd = digitRuns.end;
      digitRuns.start = start;
      digitRuns.end = end;
      return Math.min(start + limit, end);
    };
    var findVersionNumberEndIndex = (range, start, loose, digitRuns) => {
      if (!loose && range[start] === "0") {
        return start + 1;
      }
      return findDigitsEndIndex(range, start, loose ? MAX_LENGTH : MAX_LENGTH + 1, digitRuns);
    };
    var findPrereleaseIdentifierEndIndex = (range, start, loose, digitRuns) => {
      const digitsEnd = findDigitsEndIndex(range, start, MAX_LENGTH, digitRuns);
      if (isLetter(range[digitsEnd]) || range[digitsEnd] === "-") {
        let end = digitsEnd + 1;
        const limit = end + MAX_SAFE_BUILD_LENGTH;
        while (end < limit && isIdentifierCharacter(range[end])) {
          end++;
        }
        return end;
      }
      return findVersionNumberEndIndex(range, start, loose, digitRuns);
    };
    var findPrereleaseEndIndex = (range, start, loose, digitRuns) => {
      const hyphen = range[start] === "-";
      if (!loose && !hyphen) {
        return start;
      }
      const identifierStart = start + (hyphen ? 1 : 0);
      let end = findPrereleaseIdentifierEndIndex(range, identifierStart, loose, digitRuns);
      if (end === identifierStart) {
        if (!loose || !hyphen) {
          return start;
        }
        end = findPrereleaseIdentifierEndIndex(range, start, loose, digitRuns);
      }
      while (range[end] === ".") {
        const next = findPrereleaseIdentifierEndIndex(range, end + 1, loose, digitRuns);
        if (next === end + 1) {
          break;
        }
        end = next;
      }
      return end;
    };
    var findBuildIdentifierEndIndex = (range, start) => {
      let end = start;
      while (end - start < MAX_SAFE_BUILD_LENGTH && isIdentifierCharacter(range[end])) {
        end++;
      }
      return end;
    };
    var findBuildEndIndex = (range, start) => {
      if (range[start] !== "+") {
        return start;
      }
      let end = findBuildIdentifierEndIndex(range, start + 1);
      if (end === start + 1) {
        return start;
      }
      while (range[end] === ".") {
        const next = findBuildIdentifierEndIndex(range, end + 1);
        if (next === end + 1) {
          break;
        }
        end = next;
      }
      return end;
    };
    var findLooseFullVersionEndIndex = (range, start, digitRuns) => {
      let end = start;
      for (let component = 0; component < 3; component++) {
        const next = findVersionNumberEndIndex(range, end, true, digitRuns);
        if (next === end) {
          return start;
        }
        end = next;
        if (component < 2) {
          if (range[end] !== ".") {
            return start;
          }
          end++;
        }
      }
      const prereleaseEnd = findPrereleaseEndIndex(range, end, true, digitRuns);
      return findBuildEndIndex(range, prereleaseEnd);
    };
    var findPartialVersionComponentEndIndex = (range, start, digitRuns) => {
      if (isDigit(range[start])) {
        return findVersionNumberEndIndex(range, start, false, digitRuns);
      }
      return isVersionStart(range[start]) ? start + 1 : start;
    };
    var findPartialVersionEndIndex = (range, start, digitRuns) => {
      let end = findPartialVersionComponentEndIndex(range, start, digitRuns);
      for (let component = 0; component < 2; component++) {
        if (range[end] !== ".") {
          return end;
        }
        const next = findPartialVersionComponentEndIndex(range, end + 1, digitRuns);
        if (next === end + 1) {
          return end;
        }
        end = next;
      }
      const prereleaseEnd = findPrereleaseEndIndex(range, end, false, digitRuns);
      return findBuildEndIndex(range, prereleaseEnd);
    };
    var findVersionEndIndex = (range, start, digitRuns) => {
      const fullVersionEnd = findLooseFullVersionEndIndex(range, start, digitRuns);
      return fullVersionEnd !== start ? fullVersionEnd : findPartialVersionEndIndex(range, start, digitRuns);
    };
    var findRemovableWhitespaceIndex = (range, matchStart) => {
      let position = matchStart;
      if (isWhitespace(range[position])) {
        position++;
      }
      if (range[position] === "<" || range[position] === ">") {
        position++;
      }
      if (range[position] === "=") {
        position++;
      }
      return isWhitespace(range[position]) ? position : -1;
    };
    var trimComparatorWhitespace = (range) => {
      let result = "";
      let copyFrom = 0;
      let cursor = 0;
      const digitRuns = { start: -1, end: -1, previousStart: -1, previousEnd: -1 };
      while (cursor < range.length) {
        const matchStart = cursor;
        if (range[cursor] === "<" || range[cursor] === ">") {
          cursor++;
        } else if (!isVersionPrefix(range[cursor]) && !isVersionStart(range[cursor])) {
          cursor++;
          continue;
        }
        while (cursor < range.length && isVersionPrefix(range[cursor])) {
          cursor++;
        }
        if (!isVersionStart(range[cursor])) {
          continue;
        }
        const whitespacePosition = findRemovableWhitespaceIndex(range, matchStart);
        if (whitespacePosition !== -1) {
          result += range.slice(copyFrom, whitespacePosition);
          copyFrom = whitespacePosition + 1;
        }
        cursor = findVersionEndIndex(range, cursor, digitRuns);
      }
      return result + range.slice(copyFrom);
    };
    module.exports = trimComparatorWhitespace;
  }
});

// node_modules/semver/classes/range.js
var require_range = __commonJS({
  "node_modules/semver/classes/range.js"(exports, module) {
    "use strict";
    var SPACE_CHARACTERS = /\s+/g;
    var Range = class _Range {
      constructor(range, options) {
        options = parseOptions(options);
        if (range instanceof _Range) {
          if (range.loose === !!options.loose && range.includePrerelease === !!options.includePrerelease) {
            return range;
          } else {
            return new _Range(range.raw, options);
          }
        }
        if (range instanceof Comparator) {
          this.raw = range.value;
          this.set = [[range]];
          this.formatted = void 0;
          return this;
        }
        this.options = options;
        this.loose = !!options.loose;
        this.includePrerelease = !!options.includePrerelease;
        this.raw = range.trim().replace(SPACE_CHARACTERS, " ");
        this.set = this.raw.split("||").map((r) => this.parseRange(r.trim())).filter((c) => c.length);
        if (!this.set.length) {
          throw new TypeError(`Invalid SemVer Range: ${this.raw}`);
        }
        if (this.set.length > 1) {
          const first = this.set[0];
          this.set = this.set.filter((c) => !isNullSet(c[0]));
          if (this.set.length === 0) {
            this.set = [first];
          } else if (this.set.length > 1) {
            for (const c of this.set) {
              if (c.length === 1 && isAny(c[0])) {
                this.set = [c];
                break;
              }
            }
          }
        }
        this.formatted = void 0;
      }
      get range() {
        if (this.formatted === void 0) {
          this.formatted = "";
          for (let i = 0; i < this.set.length; i++) {
            if (i > 0) {
              this.formatted += "||";
            }
            const comps = this.set[i];
            for (let k = 0; k < comps.length; k++) {
              if (k > 0) {
                this.formatted += " ";
              }
              this.formatted += comps[k].toString().trim();
            }
          }
        }
        return this.formatted;
      }
      format() {
        return this.range;
      }
      toString() {
        return this.range;
      }
      parseRange(range) {
        range = range.replace(BUILDSTRIPRE, "");
        const memoOpts = (this.options.includePrerelease && FLAG_INCLUDE_PRERELEASE) | (this.options.loose && FLAG_LOOSE);
        const memoKey = memoOpts + ":" + range;
        const cached = cache.get(memoKey);
        if (cached) {
          return cached;
        }
        const loose = this.options.loose;
        const hr = loose ? re[t.HYPHENRANGELOOSE] : re[t.HYPHENRANGE];
        range = range.replace(hr, hyphenReplace(this.options.includePrerelease));
        debug("hyphen replace", range);
        range = trimComparatorWhitespace(range);
        debug("comparator trim", range);
        range = range.replace(re[t.TILDETRIM], tildeTrimReplace);
        debug("tilde trim", range);
        range = range.replace(re[t.CARETTRIM], caretTrimReplace);
        debug("caret trim", range);
        let rangeList = range.split(" ").map((comp) => parseComparator(comp, this.options)).join(" ").split(/\s+/).map((comp) => replaceGTE0(comp, this.options));
        if (loose) {
          rangeList = rangeList.filter((comp) => {
            debug("loose invalid filter", comp, this.options);
            return !!comp.match(re[t.COMPARATORLOOSE]);
          });
        }
        debug("range list", rangeList);
        const rangeMap = /* @__PURE__ */ new Map();
        const comparators = rangeList.map((comp) => new Comparator(comp, this.options));
        for (const comp of comparators) {
          if (isNullSet(comp)) {
            return [comp];
          }
          rangeMap.set(comp.value, comp);
        }
        if (rangeMap.size > 1 && rangeMap.has("")) {
          rangeMap.delete("");
        }
        const result = [...rangeMap.values()];
        cache.set(memoKey, result);
        return result;
      }
      intersects(range, options) {
        if (!(range instanceof _Range)) {
          throw new TypeError("a Range is required");
        }
        return this.set.some((thisComparators) => {
          return isSatisfiable(thisComparators, options) && range.set.some((rangeComparators) => {
            return isSatisfiable(rangeComparators, options) && thisComparators.every((thisComparator) => {
              return rangeComparators.every((rangeComparator) => {
                return thisComparator.intersects(rangeComparator, options);
              });
            });
          });
        });
      }
      // if ANY of the sets match ALL of its comparators, then pass
      test(version) {
        if (!version) {
          return false;
        }
        if (typeof version === "string") {
          try {
            version = new SemVer(version, this.options);
          } catch (er) {
            return false;
          }
        }
        for (let i = 0; i < this.set.length; i++) {
          if (testSet(this.set[i], version, this.options)) {
            return true;
          }
        }
        return false;
      }
    };
    module.exports = Range;
    var LRU = require_lrucache();
    var cache = new LRU();
    var parseOptions = require_parse_options();
    var Comparator = require_comparator();
    var debug = require_debug();
    var SemVer = require_semver();
    var trimComparatorWhitespace = require_trim_comparator_whitespace();
    var {
      safeRe: re,
      src,
      t,
      tildeTrimReplace,
      caretTrimReplace
    } = require_re();
    var { FLAG_INCLUDE_PRERELEASE, FLAG_LOOSE } = require_constants();
    var BUILDSTRIPRE = new RegExp(src[t.BUILD], "g");
    var isNullSet = (c) => c.value === "<0.0.0-0";
    var isAny = (c) => c.value === "";
    var isSatisfiable = (comparators, options) => {
      let result = true;
      const remainingComparators = comparators.slice();
      let testComparator = remainingComparators.pop();
      while (result && remainingComparators.length) {
        result = remainingComparators.every((otherComparator) => {
          return testComparator.intersects(otherComparator, options);
        });
        testComparator = remainingComparators.pop();
      }
      return result;
    };
    var parseComparator = (comp, options) => {
      comp = comp.replace(re[t.BUILD], "");
      debug("comp", comp, options);
      comp = replaceCarets(comp, options);
      debug("caret", comp);
      comp = replaceTildes(comp, options);
      debug("tildes", comp);
      comp = replaceXRanges(comp, options);
      debug("xrange", comp);
      comp = replaceStars(comp, options);
      debug("stars", comp);
      return comp;
    };
    var isX = (id) => !id || id.toLowerCase() === "x" || id === "*";
    var invalidXRangeOrder = (M, m, p) => isX(M) && !isX(m) || isX(m) && p && !isX(p);
    var replaceTildes = (comp, options) => {
      return comp.trim().split(/\s+/).map((c) => replaceTilde(c, options)).join(" ");
    };
    var replaceTilde = (comp, options) => {
      const r = options.loose ? re[t.TILDELOOSE] : re[t.TILDE];
      const z = options.includePrerelease ? "-0" : "";
      return comp.replace(r, (_, M, m, p, pr) => {
        debug("tilde", comp, _, M, m, p, pr);
        let ret;
        if (isX(M)) {
          ret = "";
        } else if (isX(m)) {
          ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
        } else if (isX(p)) {
          ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
        } else if (pr) {
          debug("replaceTilde pr", pr);
          ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
        } else {
          ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
        }
        debug("tilde return", ret);
        return ret;
      });
    };
    var replaceCarets = (comp, options) => {
      return comp.trim().split(/\s+/).map((c) => replaceCaret(c, options)).join(" ");
    };
    var replaceCaret = (comp, options) => {
      debug("caret", comp, options);
      const r = options.loose ? re[t.CARETLOOSE] : re[t.CARET];
      const z = options.includePrerelease ? "-0" : "";
      return comp.replace(r, (_, M, m, p, pr) => {
        debug("caret", comp, _, M, m, p, pr);
        let ret;
        if (isX(M)) {
          ret = "";
        } else if (isX(m)) {
          ret = `>=${M}.0.0${z} <${+M + 1}.0.0-0`;
        } else if (isX(p)) {
          if (M === "0") {
            ret = `>=${M}.${m}.0${z} <${M}.${+m + 1}.0-0`;
          } else {
            ret = `>=${M}.${m}.0${z} <${+M + 1}.0.0-0`;
          }
        } else if (pr) {
          debug("replaceCaret pr", pr);
          if (M === "0") {
            if (m === "0") {
              ret = `>=${M}.${m}.${p}-${pr} <${M}.${m}.${+p + 1}-0`;
            } else {
              ret = `>=${M}.${m}.${p}-${pr} <${M}.${+m + 1}.0-0`;
            }
          } else {
            ret = `>=${M}.${m}.${p}-${pr} <${+M + 1}.0.0-0`;
          }
        } else {
          debug("no pr");
          if (M === "0") {
            if (m === "0") {
              ret = `>=${M}.${m}.${p} <${M}.${m}.${+p + 1}-0`;
            } else {
              ret = `>=${M}.${m}.${p} <${M}.${+m + 1}.0-0`;
            }
          } else {
            ret = `>=${M}.${m}.${p} <${+M + 1}.0.0-0`;
          }
        }
        debug("caret return", ret);
        return ret;
      });
    };
    var replaceXRanges = (comp, options) => {
      debug("replaceXRanges", comp, options);
      return comp.split(/\s+/).map((c) => replaceXRange(c, options)).join(" ");
    };
    var replaceXRange = (comp, options) => {
      comp = comp.trim();
      const r = options.loose ? re[t.XRANGELOOSE] : re[t.XRANGE];
      return comp.replace(r, (ret, gtlt, M, m, p, pr) => {
        debug("xRange", comp, ret, gtlt, M, m, p, pr);
        if (invalidXRangeOrder(M, m, p)) {
          return comp;
        }
        const xM = isX(M);
        const xm = xM || isX(m);
        const xp = xm || isX(p);
        const anyX = xp;
        if (gtlt === "=" && anyX) {
          gtlt = "";
        }
        pr = options.includePrerelease ? "-0" : "";
        if (xM) {
          if (gtlt === ">" || gtlt === "<") {
            ret = "<0.0.0-0";
          } else {
            ret = "*";
          }
        } else if (gtlt && anyX) {
          if (xm) {
            m = 0;
          }
          p = 0;
          if (gtlt === ">") {
            gtlt = ">=";
            if (xm) {
              M = +M + 1;
              m = 0;
              p = 0;
            } else {
              m = +m + 1;
              p = 0;
            }
          } else if (gtlt === "<=") {
            gtlt = "<";
            if (xm) {
              M = +M + 1;
            } else {
              m = +m + 1;
            }
          }
          if (gtlt === "<") {
            pr = "-0";
          }
          ret = `${gtlt + M}.${m}.${p}${pr}`;
        } else if (xm) {
          ret = `>=${M}.0.0${pr} <${+M + 1}.0.0-0`;
        } else if (xp) {
          ret = `>=${M}.${m}.0${pr} <${M}.${+m + 1}.0-0`;
        }
        debug("xRange return", ret);
        return ret;
      });
    };
    var replaceStars = (comp, options) => {
      debug("replaceStars", comp, options);
      return comp.trim().replace(re[t.STAR], "");
    };
    var replaceGTE0 = (comp, options) => {
      debug("replaceGTE0", comp, options);
      return comp.trim().replace(re[options.includePrerelease ? t.GTE0PRE : t.GTE0], "");
    };
    var hyphenReplace = (incPr) => ($0, from, fM, fm, fp, fpr, fb, to, tM, tm, tp, tpr) => {
      if (isX(fM)) {
        from = "";
      } else if (isX(fm)) {
        from = `>=${fM}.0.0${incPr ? "-0" : ""}`;
      } else if (isX(fp)) {
        from = `>=${fM}.${fm}.0${incPr ? "-0" : ""}`;
      } else if (fpr) {
        from = `>=${from}`;
      } else {
        from = `>=${from}${incPr ? "-0" : ""}`;
      }
      if (isX(tM)) {
        to = "";
      } else if (isX(tm)) {
        to = `<${+tM + 1}.0.0-0`;
      } else if (isX(tp)) {
        to = `<${tM}.${+tm + 1}.0-0`;
      } else if (tpr) {
        to = `<=${tM}.${tm}.${tp}-${tpr}`;
      } else if (incPr) {
        to = `<${tM}.${tm}.${+tp + 1}-0`;
      } else {
        to = `<=${to}`;
      }
      return `${from} ${to}`.trim();
    };
    var testSet = (set, version, options) => {
      for (let i = 0; i < set.length; i++) {
        if (!set[i].test(version)) {
          return false;
        }
      }
      if (version.prerelease.length && !options.includePrerelease) {
        for (let i = 0; i < set.length; i++) {
          debug(set[i].semver);
          if (set[i].semver === Comparator.ANY) {
            continue;
          }
          if (set[i].semver.prerelease.length > 0) {
            const allowed = set[i].semver;
            if (allowed.major === version.major && allowed.minor === version.minor && allowed.patch === version.patch) {
              return true;
            }
          }
        }
        return false;
      }
      return true;
    };
  }
});

// node_modules/semver/classes/comparator.js
var require_comparator = __commonJS({
  "node_modules/semver/classes/comparator.js"(exports, module) {
    "use strict";
    var ANY = /* @__PURE__ */ Symbol("SemVer ANY");
    var Comparator = class _Comparator {
      static get ANY() {
        return ANY;
      }
      constructor(comp, options) {
        options = parseOptions(options);
        if (comp instanceof _Comparator) {
          if (comp.loose === !!options.loose) {
            return comp;
          } else {
            comp = comp.value;
          }
        }
        comp = comp.trim().split(/\s+/).join(" ");
        debug("comparator", comp, options);
        this.options = options;
        this.loose = !!options.loose;
        this.parse(comp);
        if (this.semver === ANY) {
          this.value = "";
        } else {
          this.value = this.operator + this.semver.version;
        }
        debug("comp", this);
      }
      parse(comp) {
        const r = this.options.loose ? re[t.COMPARATORLOOSE] : re[t.COMPARATOR];
        const m = comp.match(r);
        if (!m) {
          throw new TypeError(`Invalid comparator: ${comp}`);
        }
        this.operator = m[1] !== void 0 ? m[1] : "";
        if (this.operator === "=") {
          this.operator = "";
        }
        if (!m[2]) {
          this.semver = ANY;
        } else {
          this.semver = new SemVer(m[2], this.options.loose);
        }
      }
      toString() {
        return this.value;
      }
      test(version) {
        debug("Comparator.test", version, this.options.loose);
        if (this.semver === ANY || version === ANY) {
          return true;
        }
        if (typeof version === "string") {
          try {
            version = new SemVer(version, this.options);
          } catch (er) {
            return false;
          }
        }
        return cmp(version, this.operator, this.semver, this.options);
      }
      intersects(comp, options) {
        if (!(comp instanceof _Comparator)) {
          throw new TypeError("a Comparator is required");
        }
        if (this.operator === "") {
          if (this.value === "") {
            return true;
          }
          return new Range(comp.value, options).test(this.value);
        } else if (comp.operator === "") {
          if (comp.value === "") {
            return true;
          }
          return new Range(this.value, options).test(comp.semver);
        }
        options = parseOptions(options);
        if (options.includePrerelease && (this.value === "<0.0.0-0" || comp.value === "<0.0.0-0")) {
          return false;
        }
        if (!options.includePrerelease && (this.value.startsWith("<0.0.0") || comp.value.startsWith("<0.0.0"))) {
          return false;
        }
        if (this.operator.startsWith(">") && comp.operator.startsWith(">")) {
          return true;
        }
        if (this.operator.startsWith("<") && comp.operator.startsWith("<")) {
          return true;
        }
        if (this.semver.version === comp.semver.version && this.operator.includes("=") && comp.operator.includes("=")) {
          return true;
        }
        if (cmp(this.semver, "<", comp.semver, options) && this.operator.startsWith(">") && comp.operator.startsWith("<")) {
          return true;
        }
        if (cmp(this.semver, ">", comp.semver, options) && this.operator.startsWith("<") && comp.operator.startsWith(">")) {
          return true;
        }
        return false;
      }
    };
    module.exports = Comparator;
    var parseOptions = require_parse_options();
    var { safeRe: re, t } = require_re();
    var cmp = require_cmp();
    var debug = require_debug();
    var SemVer = require_semver();
    var Range = require_range();
  }
});

// node_modules/semver/functions/satisfies.js
var require_satisfies = __commonJS({
  "node_modules/semver/functions/satisfies.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var satisfies = (version, range, options) => {
      try {
        range = new Range(range, options);
      } catch (er) {
        return false;
      }
      return range.test(version);
    };
    module.exports = satisfies;
  }
});

// node_modules/semver/ranges/to-comparators.js
var require_to_comparators = __commonJS({
  "node_modules/semver/ranges/to-comparators.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var toComparators = (range, options) => new Range(range, options).set.map((comp) => comp.map((c) => c.value).join(" ").trim().split(" "));
    module.exports = toComparators;
  }
});

// node_modules/semver/ranges/max-satisfying.js
var require_max_satisfying = __commonJS({
  "node_modules/semver/ranges/max-satisfying.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var maxSatisfying = (versions, range, options) => {
      let max = null;
      let maxSV = null;
      let rangeObj = null;
      try {
        rangeObj = new Range(range, options);
      } catch (er) {
        return null;
      }
      versions.forEach((v) => {
        if (rangeObj.test(v)) {
          if (!max || maxSV.compare(v) === -1) {
            max = v;
            maxSV = new SemVer(max, options);
          }
        }
      });
      return max;
    };
    module.exports = maxSatisfying;
  }
});

// node_modules/semver/ranges/min-satisfying.js
var require_min_satisfying = __commonJS({
  "node_modules/semver/ranges/min-satisfying.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var minSatisfying = (versions, range, options) => {
      let min = null;
      let minSV = null;
      let rangeObj = null;
      try {
        rangeObj = new Range(range, options);
      } catch (er) {
        return null;
      }
      versions.forEach((v) => {
        if (rangeObj.test(v)) {
          if (!min || minSV.compare(v) === 1) {
            min = v;
            minSV = new SemVer(min, options);
          }
        }
      });
      return min;
    };
    module.exports = minSatisfying;
  }
});

// node_modules/semver/ranges/min-version.js
var require_min_version = __commonJS({
  "node_modules/semver/ranges/min-version.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Range = require_range();
    var gt = require_gt();
    var minVersion = (range, loose) => {
      range = new Range(range, loose);
      let minver = new SemVer("0.0.0");
      if (range.test(minver)) {
        return minver;
      }
      minver = new SemVer("0.0.0-0");
      if (range.test(minver)) {
        return minver;
      }
      minver = null;
      for (let i = 0; i < range.set.length; ++i) {
        const comparators = range.set[i];
        let setMin = null;
        comparators.forEach((comparator) => {
          const compver = new SemVer(comparator.semver.version);
          switch (comparator.operator) {
            case ">":
              if (compver.prerelease.length === 0) {
                compver.patch++;
              } else {
                compver.prerelease.push(0);
              }
              compver.raw = compver.format();
            /* fallthrough */
            case "":
            case ">=":
              if (!setMin || gt(compver, setMin)) {
                setMin = compver;
              }
              break;
            case "<":
            case "<=":
              break;
            /* istanbul ignore next */
            default:
              throw new Error(`Unexpected operation: ${comparator.operator}`);
          }
        });
        if (setMin && (!minver || gt(minver, setMin))) {
          minver = setMin;
        }
      }
      if (minver && range.test(minver)) {
        return minver;
      }
      return null;
    };
    module.exports = minVersion;
  }
});

// node_modules/semver/ranges/valid.js
var require_valid2 = __commonJS({
  "node_modules/semver/ranges/valid.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var validRange2 = (range, options) => {
      try {
        return new Range(range, options).range || "*";
      } catch (er) {
        return null;
      }
    };
    module.exports = validRange2;
  }
});

// node_modules/semver/ranges/outside.js
var require_outside = __commonJS({
  "node_modules/semver/ranges/outside.js"(exports, module) {
    "use strict";
    var SemVer = require_semver();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var Range = require_range();
    var satisfies = require_satisfies();
    var gt = require_gt();
    var lt = require_lt();
    var lte = require_lte();
    var gte = require_gte();
    var outside = (version, range, hilo, options) => {
      version = new SemVer(version, options);
      range = new Range(range, options);
      let gtfn, ltefn, ltfn, comp, ecomp;
      switch (hilo) {
        case ">":
          gtfn = gt;
          ltefn = lte;
          ltfn = lt;
          comp = ">";
          ecomp = ">=";
          break;
        case "<":
          gtfn = lt;
          ltefn = gte;
          ltfn = gt;
          comp = "<";
          ecomp = "<=";
          break;
        default:
          throw new TypeError('Must provide a hilo val of "<" or ">"');
      }
      if (satisfies(version, range, options)) {
        return false;
      }
      for (let i = 0; i < range.set.length; ++i) {
        const comparators = range.set[i];
        let high = null;
        let low = null;
        comparators.forEach((comparator) => {
          if (comparator.semver === ANY) {
            comparator = new Comparator(">=0.0.0");
          }
          high = high || comparator;
          low = low || comparator;
          if (gtfn(comparator.semver, high.semver, options)) {
            high = comparator;
          } else if (ltfn(comparator.semver, low.semver, options)) {
            low = comparator;
          }
        });
        if (high.operator === comp || high.operator === ecomp) {
          return false;
        }
        if ((!low.operator || low.operator === comp) && ltefn(version, low.semver)) {
          return false;
        } else if (low.operator === ecomp && ltfn(version, low.semver)) {
          return false;
        }
      }
      return true;
    };
    module.exports = outside;
  }
});

// node_modules/semver/ranges/gtr.js
var require_gtr = __commonJS({
  "node_modules/semver/ranges/gtr.js"(exports, module) {
    "use strict";
    var outside = require_outside();
    var gtr = (version, range, options) => outside(version, range, ">", options);
    module.exports = gtr;
  }
});

// node_modules/semver/ranges/ltr.js
var require_ltr = __commonJS({
  "node_modules/semver/ranges/ltr.js"(exports, module) {
    "use strict";
    var outside = require_outside();
    var ltr = (version, range, options) => outside(version, range, "<", options);
    module.exports = ltr;
  }
});

// node_modules/semver/ranges/intersects.js
var require_intersects = __commonJS({
  "node_modules/semver/ranges/intersects.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var intersects2 = (r1, r2, options) => {
      r1 = new Range(r1, options);
      r2 = new Range(r2, options);
      return r1.intersects(r2, options);
    };
    module.exports = intersects2;
  }
});

// node_modules/semver/ranges/simplify.js
var require_simplify = __commonJS({
  "node_modules/semver/ranges/simplify.js"(exports, module) {
    "use strict";
    var satisfies = require_satisfies();
    var compare = require_compare();
    module.exports = (versions, range, options) => {
      const set = [];
      let first = null;
      let prev = null;
      const v = versions.sort((a, b) => compare(a, b, options));
      for (const version of v) {
        const included = satisfies(version, range, options);
        if (included) {
          prev = version;
          if (!first) {
            first = version;
          }
        } else {
          if (prev) {
            set.push([first, prev]);
          }
          prev = null;
          first = null;
        }
      }
      if (first) {
        set.push([first, null]);
      }
      const ranges = [];
      for (const [min, max] of set) {
        if (min === max) {
          ranges.push(min);
        } else if (!max && min === v[0]) {
          ranges.push("*");
        } else if (!max) {
          ranges.push(`>=${min}`);
        } else if (min === v[0]) {
          ranges.push(`<=${max}`);
        } else {
          ranges.push(`${min} - ${max}`);
        }
      }
      const simplified = ranges.join(" || ");
      const original = typeof range.raw === "string" ? range.raw : String(range);
      return simplified.length < original.length ? simplified : range;
    };
  }
});

// node_modules/semver/ranges/subset.js
var require_subset = __commonJS({
  "node_modules/semver/ranges/subset.js"(exports, module) {
    "use strict";
    var Range = require_range();
    var Comparator = require_comparator();
    var { ANY } = Comparator;
    var satisfies = require_satisfies();
    var compare = require_compare();
    var subset = (sub, dom, options = {}) => {
      if (sub === dom) {
        return true;
      }
      sub = new Range(sub, options);
      dom = new Range(dom, options);
      let sawNonNull = false;
      OUTER: for (const simpleSub of sub.set) {
        for (const simpleDom of dom.set) {
          const isSub = simpleSubset(simpleSub, simpleDom, options);
          sawNonNull = sawNonNull || isSub !== null;
          if (isSub) {
            continue OUTER;
          }
        }
        if (sawNonNull) {
          return false;
        }
      }
      return true;
    };
    var minimumVersionWithPreRelease = [new Comparator(">=0.0.0-0")];
    var minimumVersion = [new Comparator(">=0.0.0")];
    var simpleSubset = (sub, dom, options) => {
      if (sub === dom) {
        return true;
      }
      if (sub.length === 1 && sub[0].semver === ANY) {
        if (dom.length === 1 && dom[0].semver === ANY) {
          return true;
        } else if (options.includePrerelease) {
          sub = minimumVersionWithPreRelease;
        } else {
          sub = minimumVersion;
        }
      }
      if (dom.length === 1 && dom[0].semver === ANY) {
        if (options.includePrerelease) {
          return true;
        } else {
          dom = minimumVersion;
        }
      }
      const eqSet = /* @__PURE__ */ new Set();
      let gt, lt;
      for (const c of sub) {
        if (c.operator === ">" || c.operator === ">=") {
          gt = higherGT(gt, c, options);
        } else if (c.operator === "<" || c.operator === "<=") {
          lt = lowerLT(lt, c, options);
        } else {
          eqSet.add(c.semver);
        }
      }
      if (eqSet.size > 1) {
        return null;
      }
      let gtltComp;
      if (gt && lt) {
        gtltComp = compare(gt.semver, lt.semver, options);
        if (gtltComp > 0) {
          return null;
        } else if (gtltComp === 0 && (gt.operator !== ">=" || lt.operator !== "<=")) {
          return null;
        }
      }
      for (const eq of eqSet) {
        if (gt && !satisfies(eq, String(gt), options)) {
          return null;
        }
        if (lt && !satisfies(eq, String(lt), options)) {
          return null;
        }
        for (const c of dom) {
          if (!satisfies(eq, String(c), options)) {
            return false;
          }
        }
        return true;
      }
      let higher, lower;
      let hasDomLT, hasDomGT;
      let needDomLTPre = lt && !options.includePrerelease && lt.semver.prerelease.length ? lt.semver : false;
      let needDomGTPre = gt && !options.includePrerelease && gt.semver.prerelease.length ? gt.semver : false;
      if (needDomLTPre && needDomLTPre.prerelease.length === 1 && lt.operator === "<" && needDomLTPre.prerelease[0] === 0) {
        needDomLTPre = false;
      }
      for (const c of dom) {
        hasDomGT = hasDomGT || c.operator === ">" || c.operator === ">=";
        hasDomLT = hasDomLT || c.operator === "<" || c.operator === "<=";
        if (gt) {
          if (needDomGTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomGTPre.major && c.semver.minor === needDomGTPre.minor && c.semver.patch === needDomGTPre.patch) {
              needDomGTPre = false;
            }
          }
          if (c.operator === ">" || c.operator === ">=") {
            higher = higherGT(gt, c, options);
            if (higher === c && higher !== gt) {
              return false;
            }
          } else if (gt.operator === ">=" && !c.test(gt.semver)) {
            return false;
          }
        }
        if (lt) {
          if (needDomLTPre) {
            if (c.semver.prerelease && c.semver.prerelease.length && c.semver.major === needDomLTPre.major && c.semver.minor === needDomLTPre.minor && c.semver.patch === needDomLTPre.patch) {
              needDomLTPre = false;
            }
          }
          if (c.operator === "<" || c.operator === "<=") {
            lower = lowerLT(lt, c, options);
            if (lower === c && lower !== lt) {
              return false;
            }
          } else if (lt.operator === "<=" && !c.test(lt.semver)) {
            return false;
          }
        }
        if (!c.operator && (lt || gt) && gtltComp !== 0) {
          return false;
        }
      }
      if (gt && hasDomLT && !lt && gtltComp !== 0) {
        return false;
      }
      if (lt && hasDomGT && !gt && gtltComp !== 0) {
        return false;
      }
      if (needDomGTPre || needDomLTPre) {
        return false;
      }
      return true;
    };
    var higherGT = (a, b, options) => {
      if (!a) {
        return b;
      }
      const comp = compare(a.semver, b.semver, options);
      return comp > 0 ? a : comp < 0 ? b : b.operator === ">" && a.operator === ">=" ? b : a;
    };
    var lowerLT = (a, b, options) => {
      if (!a) {
        return b;
      }
      const comp = compare(a.semver, b.semver, options);
      return comp < 0 ? a : comp > 0 ? b : b.operator === "<" && a.operator === "<=" ? b : a;
    };
    module.exports = subset;
  }
});

// node_modules/semver/index.js
var require_semver2 = __commonJS({
  "node_modules/semver/index.js"(exports, module) {
    "use strict";
    var internalRe = require_re();
    var constants = require_constants();
    var SemVer = require_semver();
    var identifiers = require_identifiers();
    var parse = require_parse();
    var valid = require_valid();
    var clean = require_clean();
    var inc = require_inc();
    var diff = require_diff();
    var major = require_major();
    var minor = require_minor();
    var patch = require_patch();
    var prerelease = require_prerelease();
    var compare = require_compare();
    var rcompare = require_rcompare();
    var compareLoose = require_compare_loose();
    var compareBuild = require_compare_build();
    var sort = require_sort();
    var rsort = require_rsort();
    var gt = require_gt();
    var lt = require_lt();
    var eq = require_eq();
    var neq = require_neq();
    var gte = require_gte();
    var lte = require_lte();
    var cmp = require_cmp();
    var coerce = require_coerce();
    var truncate = require_truncate();
    var Comparator = require_comparator();
    var Range = require_range();
    var satisfies = require_satisfies();
    var toComparators = require_to_comparators();
    var maxSatisfying = require_max_satisfying();
    var minSatisfying = require_min_satisfying();
    var minVersion = require_min_version();
    var validRange2 = require_valid2();
    var outside = require_outside();
    var gtr = require_gtr();
    var ltr = require_ltr();
    var intersects2 = require_intersects();
    var simplifyRange = require_simplify();
    var subset = require_subset();
    module.exports = {
      parse,
      valid,
      clean,
      inc,
      diff,
      major,
      minor,
      patch,
      prerelease,
      compare,
      rcompare,
      compareLoose,
      compareBuild,
      sort,
      rsort,
      gt,
      lt,
      eq,
      neq,
      gte,
      lte,
      cmp,
      coerce,
      truncate,
      Comparator,
      Range,
      satisfies,
      toComparators,
      maxSatisfying,
      minSatisfying,
      minVersion,
      validRange: validRange2,
      outside,
      gtr,
      ltr,
      intersects: intersects2,
      simplifyRange,
      subset,
      SemVer,
      re: internalRe.re,
      src: internalRe.src,
      tokens: internalRe.t,
      SEMVER_SPEC_VERSION: constants.SEMVER_SPEC_VERSION,
      RELEASE_TYPES: constants.RELEASE_TYPES,
      compareIdentifiers: identifiers.compareIdentifiers,
      rcompareIdentifiers: identifiers.rcompareIdentifiers
    };
  }
});

// packages/build-tools/src/cli.ts
import { parseArgs } from "node:util";

// packages/build-tools/src/commands/detection-input.ts
import { writeFile } from "node:fs/promises";

// packages/sdk/dist/node/collect-detection-input.js
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";

// packages/sdk/dist/framework-detection.js
var FRAMEWORK_DETECTION_CONTENT_PATHS = [
  "Cargo.toml",
  "Pipfile",
  "app.cjs",
  "app.cts",
  "app.js",
  "app.mjs",
  "app.mts",
  "app.ts",
  "config.json",
  "config.toml",
  "config.yaml",
  "index.cjs",
  "index.cts",
  "index.js",
  "index.mjs",
  "index.mts",
  "index.ts",
  "main.cjs",
  "main.cts",
  "main.js",
  "main.mjs",
  "main.mts",
  "main.ts",
  "manage.py",
  "package.json",
  "pyproject.toml",
  "requirements.txt",
  "server.cjs",
  "server.cts",
  "server.js",
  "server.mjs",
  "server.mts",
  "server.ts",
  "src/app.cjs",
  "src/app.cts",
  "src/app.js",
  "src/app.mjs",
  "src/app.mts",
  "src/app.ts",
  "src/index.cjs",
  "src/index.cts",
  "src/index.js",
  "src/index.mjs",
  "src/index.mts",
  "src/index.ts",
  "src/main.cjs",
  "src/main.cts",
  "src/main.js",
  "src/main.mjs",
  "src/main.mts",
  "src/main.ts",
  "src/server.cjs",
  "src/server.cts",
  "src/server.js",
  "src/server.mjs",
  "src/server.mts",
  "src/server.ts",
  "vite.config.js",
  "vite.config.ts"
];
var FRAMEWORK_DETECTION_MAX_FILE_BYTES = 64 * 1024;

// packages/sdk/dist/node/collect-detection-input.js
var IGNORED_DIRS = /* @__PURE__ */ new Set(["node_modules", "dist", "build", "coverage"]);
var DETECTION_MAX_DEPTH = 3;
var DETECTION_MAX_PATHS = 2e3;
var CONTENT_PATHS = /* @__PURE__ */ new Set(["package.json", ...FRAMEWORK_DETECTION_CONTENT_PATHS]);
async function collectDetectionInput(root) {
  const paths = [];
  const files = {};
  async function walk(dir, depth) {
    if (paths.length >= DETECTION_MAX_PATHS)
      return;
    const entries = await readdir(dir, { withFileTypes: true }).catch(() => []);
    for (const entry of entries) {
      if (paths.length >= DETECTION_MAX_PATHS)
        return;
      const absolute = join(dir, entry.name);
      const rel = relative(root, absolute).split(sep).join("/");
      if (entry.isDirectory()) {
        const skip = entry.name.startsWith(".") || IGNORED_DIRS.has(entry.name);
        if (!skip && depth < DETECTION_MAX_DEPTH)
          await walk(absolute, depth + 1);
      } else if (entry.isFile()) {
        paths.push(rel);
        if (CONTENT_PATHS.has(rel) && (await stat(absolute)).size <= FRAMEWORK_DETECTION_MAX_FILE_BYTES) {
          files[rel] = await readFile(absolute, "utf8");
        }
      }
    }
  }
  await walk(root, 0);
  return { paths, files };
}

// packages/build-tools/src/commands/detection-input.ts
async function writeDetectionInput(options) {
  const json = JSON.stringify(await collectDetectionInput(options.appDir));
  if (options.output) await writeFile(options.output, json);
  else process.stdout.write(`${json}
`);
}

// packages/build-tools/src/commands/generate-manifest.ts
import * as fs4 from "fs";
import * as path4 from "path";

// packages/build-tools/src/utils/vercel-config.ts
import * as fs from "fs";
import * as path from "path";
function parseVercelConfig(configPath) {
  if (!fs.existsSync(configPath)) {
    throw new Error(`Config file not found: ${configPath}`);
  }
  const configContent = fs.readFileSync(configPath, "utf8");
  const config = JSON.parse(configContent);
  if (!config.routes || !Array.isArray(config.routes)) {
    return [];
  }
  return config.routes.map(convertVercelRoute);
}
function convertVercelRoute(vercelRoute) {
  const route = {};
  if (vercelRoute.handle) {
    route.handle = vercelRoute.handle;
  }
  if (vercelRoute.src) {
    route.src = vercelRoute.src;
  }
  if (vercelRoute.dest !== void 0) {
    route.dest = vercelRoute.dest;
  }
  if (vercelRoute.headers) {
    route.headers = vercelRoute.headers;
  }
  if (vercelRoute.methods) {
    route.methods = vercelRoute.methods;
  }
  if (vercelRoute.continue !== void 0) {
    route.continue = vercelRoute.continue;
  }
  if (vercelRoute.caseSensitive !== void 0) {
    route.caseSensitive = vercelRoute.caseSensitive;
  }
  if (vercelRoute.check !== void 0) {
    route.check = vercelRoute.check;
  }
  if (vercelRoute.status !== void 0) {
    route.status = vercelRoute.status;
  }
  if (vercelRoute.has) {
    route.has = vercelRoute.has.map(convertHasCondition);
  }
  if (vercelRoute.missing) {
    route.missing = vercelRoute.missing.map(convertHasCondition);
  }
  if (vercelRoute.locale) {
    route.locale = vercelRoute.locale;
  }
  if (vercelRoute.mitigate) {
    route.mitigate = vercelRoute.mitigate;
  }
  if (vercelRoute.transforms) {
    route.transforms = vercelRoute.transforms;
  }
  if (vercelRoute.override !== void 0) {
    route.override = vercelRoute.override;
  }
  if (vercelRoute.important !== void 0) {
    route.important = vercelRoute.important;
  }
  if (vercelRoute.middlewareRawSrc) {
    route.middlewareRawSrc = vercelRoute.middlewareRawSrc;
  }
  if (vercelRoute.middlewarePath !== void 0) {
    route.middlewarePath = vercelRoute.middlewarePath;
  }
  return route;
}
function convertHasCondition(condition) {
  return {
    type: condition.type,
    key: condition.key,
    value: condition.value
  };
}
function parseOverrides(configPath) {
  if (!fs.existsSync(configPath)) {
    return {};
  }
  const configContent = fs.readFileSync(configPath, "utf8");
  const config = JSON.parse(configContent);
  return config.overrides || {};
}
function parseWildcardConfig(configPath) {
  if (!fs.existsSync(configPath)) return void 0;
  const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
  if (config.wildcard === void 0 || config.wildcard === null) return void 0;
  if (!Array.isArray(config.wildcard)) throw new Error("config.json wildcard must be an array");
  return config.wildcard.map((w, i) => {
    const { domain, value } = w ?? {};
    if (typeof domain !== "string" || !domain || typeof value !== "string") {
      throw new Error(`config.json wildcard[${i}] needs a domain and a string value`);
    }
    return { domain, value };
  });
}
function readNextRoutesConfig(funcDir) {
  const vcConfig = path.join(funcDir, ".vc-config.json");
  if (!fs.existsSync(vcConfig)) return void 0;
  const { handler, filePathMap } = JSON.parse(fs.readFileSync(vcConfig, "utf8"));
  if (typeof handler !== "string" || path.basename(handler) !== "___next_launcher.cjs") return void 0;
  const inFunction = path.posix.join(path.posix.dirname(handler), ".next", "routes-manifest.json");
  let manifest = path.join(funcDir, inFunction);
  const mapped = filePathMap?.[inFunction];
  if (!fs.existsSync(manifest) && typeof mapped === "string") {
    const outputDir = funcDir.split(`${path.sep}functions${path.sep}`)[0];
    manifest = path.resolve(outputDir, "..", "..", mapped);
  }
  if (!fs.existsSync(manifest)) return void 0;
  const { basePath, redirects } = JSON.parse(fs.readFileSync(manifest, "utf8"));
  return {
    basePath: typeof basePath === "string" ? basePath : "",
    trailingSlash: Array.isArray(redirects) && redirects.some((r) => r?.internal === true && r.destination === "/:notfile/")
  };
}
function parseImagesConfig(configPath) {
  if (!fs.existsSync(configPath)) {
    return void 0;
  }
  const configContent = fs.readFileSync(configPath, "utf8");
  const config = JSON.parse(configContent);
  if (!config.images || typeof config.images !== "object") {
    return void 0;
  }
  const img = config.images;
  if (!Array.isArray(img.sizes) || !Array.isArray(img.domains)) {
    return void 0;
  }
  return img;
}
function readJson(configPath) {
  if (!fs.existsSync(configPath)) return void 0;
  return JSON.parse(fs.readFileSync(configPath, "utf8"));
}
function parseScheduleConfig(configPath) {
  const config = readJson(configPath);
  const out = {};
  if (config?.schedules !== void 0) out.schedules = config.schedules;
  if (config?.crons !== void 0) out.crons = config.crons;
  return out;
}
function readProjectTrailingSlash(projectDir) {
  for (const configPath of [
    path.join(projectDir, "vercel.json"),
    path.join(projectDir, ".vercel", "vercel.json")
  ]) {
    if (fs.existsSync(configPath)) {
      const config = JSON.parse(fs.readFileSync(configPath, "utf8"));
      return config.trailingSlash === true;
    }
  }
  return false;
}
function buildFileManifest(staticDir) {
  const files = [];
  function scanDirectory(dir, baseDir) {
    if (!fs.existsSync(dir)) {
      return;
    }
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relativePath = path.relative(baseDir, fullPath);
      if (entry.isDirectory()) {
        scanDirectory(fullPath, baseDir);
      } else if (entry.isFile()) {
        const webPath = "/" + relativePath.split(path.sep).join("/");
        files.push(webPath);
      }
    }
  }
  scanDirectory(staticDir, staticDir);
  return files.sort();
}

// packages/build-tools/src/utils.ts
import * as fs2 from "fs";
import * as path2 from "path";
import * as os from "os";
import * as crypto from "crypto";

// packages/build-tools/src/runtime-cache-bootstrap.ts
function generateRuntimeCacheBootstrapSource() {
  return `
const RUNTIME_CACHE_MAX_BYTES = 2 * 1024 * 1024;
const NEXT_CACHE_HANDLERS_SYMBOL = Symbol.for("@next/cache-handlers");
const HEADERS_VERCEL_CACHE_STATE = "x-vercel-cache-state";
const HEADERS_VERCEL_REVALIDATE = "x-vercel-revalidate";
const HEADERS_VERCEL_CACHE_TAGS = "x-vercel-cache-tags";
const HEADERS_VERCEL_CACHE_ITEM_NAME = "x-vercel-cache-item-name";
let _runtimeCacheWarned = false;
let _nextRemoteCacheHandler = null;
const nextPendingSets = new Map();
const nextTagExpiryLocal = new Map();

function resolveRuntimeCacheHttpConfig() {
  const endpoint = process.env.RUNTIME_CACHE_ENDPOINT;
  if (!endpoint) return null;
  let timeout = 500;
  if (process.env.RUNTIME_CACHE_TIMEOUT) {
    const parsed = parseInt(process.env.RUNTIME_CACHE_TIMEOUT, 10);
    if (!isNaN(parsed) && parsed > 0) timeout = parsed;
  }
  const base = String(endpoint).endsWith("/")
    ? String(endpoint)
    : String(endpoint) + "/";
  return { endpoint: base, timeout };
}

function authHeadersFromToken(token) {
  if (typeof token === "string" && token.trim()) {
    return { Authorization: "Bearer " + token.trim() };
  }
  return {};
}

function runtimeCacheAuthHeaders() {
  const ctx = globalThis[Symbol.for("@vercel/request-context")]?.get?.();
  return authHeadersFromToken(ctx?.platformToken);
}

function warnRuntimeCacheUnavailableOnce() {
  if (_runtimeCacheWarned) return;
  console.warn(
    "[handler] Runtime Cache unavailable in this environment. Falling back to in-memory remote cache.",
  );
  _runtimeCacheWarned = true;
}

async function buildCacheHttpGet(cfg, key, authHeaders) {
  const headers = authHeaders || runtimeCacheAuthHeaders();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), cfg.timeout);
  try {
    const res = await fetch(cfg.endpoint + key, {
      method: "GET",
      headers,
      signal: controller.signal,
    });
    if (res.status === 404) {
      clearTimeout(timeoutId);
      return null;
    }
    if (res.status === 200) {
      const cacheState = res.headers.get(HEADERS_VERCEL_CACHE_STATE);
      if (cacheState !== "fresh") {
        if (res.body && typeof res.body.cancel === "function") res.body.cancel();
        clearTimeout(timeoutId);
        return null;
      }
      const result = await res.json();
      clearTimeout(timeoutId);
      return result;
    }
    clearTimeout(timeoutId);
    throw new Error("Failed to get cache: " + res.statusText);
  } catch (error) {
    clearTimeout(timeoutId);
    if (error && error.name === "AbortError") {
      console.error(
        "[handler] Runtime cache GET timed out after " + cfg.timeout + "ms",
      );
    } else {
      console.error("[handler] Runtime cache GET error:", error);
    }
    return null;
  }
}

async function buildCacheHttpSet(cfg, key, value, options, authHeaders) {
  const headers = authHeaders || runtimeCacheAuthHeaders();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), cfg.timeout);
  try {
    const optionalHeaders = {};
    if (options && options.ttl != null) {
      optionalHeaders[HEADERS_VERCEL_REVALIDATE] = String(options.ttl);
    }
    if (options && options.tags && options.tags.length > 0) {
      optionalHeaders[HEADERS_VERCEL_CACHE_TAGS] = options.tags.join(",");
    }
    if (options && options.name) {
      optionalHeaders[HEADERS_VERCEL_CACHE_ITEM_NAME] = options.name;
    }
    const res = await fetch(cfg.endpoint + key, {
      method: "POST",
      headers: {
        ...headers,
        ...optionalHeaders,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(value),
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (res.status !== 200) {
      throw new Error(
        "Failed to set cache: " + res.status + " " + res.statusText,
      );
    }
  } catch (error) {
    clearTimeout(timeoutId);
    if (error && error.name === "AbortError") {
      console.error(
        "[handler] Runtime cache SET timed out after " + cfg.timeout + "ms",
      );
    } else {
      console.error("[handler] Runtime cache SET error:", error);
    }
  }
}

async function buildCacheHttpDelete(cfg, key, authHeaders) {
  const headers = authHeaders || runtimeCacheAuthHeaders();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), cfg.timeout);
  try {
    const res = await fetch(cfg.endpoint + key, {
      method: "DELETE",
      headers,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (res.status !== 200) {
      throw new Error("Failed to delete cache: " + res.statusText);
    }
  } catch (error) {
    clearTimeout(timeoutId);
    if (error && error.name === "AbortError") {
      console.error(
        "[handler] Runtime cache DELETE timed out after " + cfg.timeout + "ms",
      );
    } else {
      console.error("[handler] Runtime cache DELETE error:", error);
    }
  }
}

async function buildCacheHttpExpireTag(cfg, tag, authHeaders) {
  const headers = authHeaders || runtimeCacheAuthHeaders();
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), cfg.timeout);
  try {
    const tags = Array.isArray(tag) ? tag.join(",") : String(tag);
    const res = await fetch(
      cfg.endpoint + "revalidate?tags=" + encodeURIComponent(tags),
      {
        method: "POST",
        headers,
        signal: controller.signal,
      },
    );
    clearTimeout(timeoutId);
    if (res.status !== 200) {
      throw new Error("Failed to revalidate tag: " + res.statusText);
    }
  } catch (error) {
    clearTimeout(timeoutId);
    if (error && error.name === "AbortError") {
      console.error(
        "[handler] Runtime cache expireTag timed out after " +
          cfg.timeout +
          "ms",
      );
    } else {
      console.error("[handler] Runtime cache expireTag error:", error);
    }
  }
}

/**
 * Per-invoke Runtime Cache for \`@vercel/functions\` getCache() via
 * \`getContext().cache\`. Closes over the invoke JWT so auth cannot outlive
 * the request context (same failure mode Vercel fixed in #13454).
 */
function createInvokeRuntimeCache(platformToken) {
  const cfg = resolveRuntimeCacheHttpConfig();
  const auth = authHeadersFromToken(platformToken);
  if (!cfg || !auth.Authorization) return undefined;
  return {
    get(key) {
      return buildCacheHttpGet(cfg, key, auth);
    },
    set(key, value, options) {
      return buildCacheHttpSet(cfg, key, value, options, auth);
    },
    delete(key) {
      return buildCacheHttpDelete(cfg, key, auth);
    },
    expireTag(tag) {
      return buildCacheHttpExpireTag(cfg, tag, auth);
    },
  };
}

function bufferToStream(buf) {
  return new ReadableStream({
    start(controller) {
      controller.enqueue(new Uint8Array(buf));
      controller.close();
    },
  });
}

async function streamToBuffer(stream) {
  const reader = stream.getReader();
  const chunks = [];
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) chunks.push(value);
  }
  return Buffer.concat(chunks);
}

function createInMemoryNextRemoteCacheHandler() {
  const store = new Map();
  return {
    async get(cacheKey) {
      const pending = nextPendingSets.get(cacheKey);
      if (pending) await pending;
      const stored = store.get(cacheKey);
      if (!stored) return undefined;
      if (Date.now() > stored.timestamp + stored.expire * 1000) return undefined;
      return {
        value: bufferToStream(Buffer.from(stored.valueBase64, "base64")),
        tags: stored.tags,
        stale: stored.stale,
        timestamp: stored.timestamp,
        expire: stored.expire,
        revalidate: stored.revalidate,
      };
    },
    async set(cacheKey, pendingEntry) {
      let resolvePending;
      const pendingPromise = new Promise((resolve) => {
        resolvePending = resolve;
      });
      nextPendingSets.set(cacheKey, pendingPromise);
      try {
        const entry = await pendingEntry;
        const buf = await streamToBuffer(entry.value);
        if (buf.byteLength > RUNTIME_CACHE_MAX_BYTES) {
          throw new Error(
            "Runtime cache entry exceeds " +
              RUNTIME_CACHE_MAX_BYTES +
              " byte limit",
          );
        }
        store.set(cacheKey, {
          valueBase64: buf.toString("base64"),
          tags: entry.tags || [],
          stale: entry.stale,
          timestamp: entry.timestamp,
          expire: entry.expire,
          revalidate: entry.revalidate,
        });
      } finally {
        resolvePending();
        nextPendingSets.delete(cacheKey);
      }
    },
    async refreshTags() {},
    async getExpiration() {
      return 0;
    },
    async updateTags(tags) {
      for (const tag of tags || []) {
        for (const [k, v] of store.entries()) {
          if (v.tags && v.tags.includes(tag)) store.delete(k);
        }
      }
    },
  };
}

function createHttpNextRemoteCacheHandler(cfg) {
  return {
    async get(cacheKey, softTags) {
      const pending = nextPendingSets.get(cacheKey);
      if (pending) await pending;
      const stored = await buildCacheHttpGet(cfg, cacheKey);
      if (!stored || stored.kind !== "next-cache-entry") return undefined;
      for (const tag of softTags || []) {
        const expiredAt = nextTagExpiryLocal.get(tag);
        if (expiredAt != null && expiredAt >= stored.timestamp) return undefined;
      }
      if (Date.now() > stored.timestamp + stored.expire * 1000) return undefined;
      return {
        value: bufferToStream(Buffer.from(stored.valueBase64, "base64")),
        tags: stored.tags || [],
        stale: stored.stale,
        timestamp: stored.timestamp,
        expire: stored.expire,
        revalidate: stored.revalidate,
      };
    },
    async set(cacheKey, pendingEntry) {
      let resolvePending;
      const pendingPromise = new Promise((resolve) => {
        resolvePending = resolve;
      });
      nextPendingSets.set(cacheKey, pendingPromise);
      try {
        const entry = await pendingEntry;
        const buf = await streamToBuffer(entry.value);
        if (buf.byteLength > RUNTIME_CACHE_MAX_BYTES) {
          throw new Error(
            "Runtime cache entry exceeds " +
              RUNTIME_CACHE_MAX_BYTES +
              " byte limit",
          );
        }
        const stored = {
          kind: "next-cache-entry",
          valueBase64: buf.toString("base64"),
          tags: entry.tags || [],
          stale: entry.stale,
          timestamp: entry.timestamp,
          expire: entry.expire,
          revalidate: entry.revalidate,
        };
        await buildCacheHttpSet(cfg, cacheKey, stored, {
          tags: stored.tags,
          name: cacheKey,
        });
      } finally {
        resolvePending();
        nextPendingSets.delete(cacheKey);
      }
    },
    async refreshTags() {
      nextTagExpiryLocal.clear();
    },
    async getExpiration(tags) {
      let max = 0;
      for (const tag of tags || []) {
        const ts = nextTagExpiryLocal.get(tag) || 0;
        if (ts > max) max = ts;
      }
      return max;
    },
    async updateTags(tags) {
      // Remote-first: only stamp local map after durable clock succeeds.
      await buildCacheHttpExpireTag(cfg, tags || []);
      const now = Date.now();
      for (const tag of tags || []) nextTagExpiryLocal.set(tag, now);
    },
  };
}

function createNextRemoteCacheHandler() {
  const cfg = resolveRuntimeCacheHttpConfig();
  if (!cfg) {
    warnRuntimeCacheUnavailableOnce();
    return createInMemoryNextRemoteCacheHandler();
  }
  return createHttpNextRemoteCacheHandler(cfg);
}

function installNextRemoteCacheHandler() {
  if (_nextRemoteCacheHandler) return;
  _nextRemoteCacheHandler = createNextRemoteCacheHandler();
  const existing = globalThis[NEXT_CACHE_HANDLERS_SYMBOL];
  if (existing && typeof existing === "object") {
    existing.RemoteCache = _nextRemoteCacheHandler;
  } else {
    globalThis[NEXT_CACHE_HANDLERS_SYMBOL] = {
      RemoteCache: _nextRemoteCacheHandler,
    };
  }
}

installNextRemoteCacheHandler();
`;
}

// packages/build-tools/src/handler-wrapper.ts
function generateHandlerWrapper(handlerFile, options = {}) {
  const handlerPath = JSON.stringify("./" + handlerFile.replace(/\\/g, "/"));
  const isEdgeRuntime = options.runtime === "edge" || options.deploymentTarget === "v8-worker";
  const useWebApi = options.useWebApi === true;
  const runtimeCacheBootstrap = generateRuntimeCacheBootstrapSource();
  return `/* eslint-disable @typescript-eslint/no-require-imports */

const { Readable } = require("stream");
const { EventEmitter } = require("events");
const { AsyncLocalStorage } = require("node:async_hooks");
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

// Match Next's node-environment-baseline: expose ALS before Next modules load so
// createAsyncLocalStorage() captures the real implementation, not FakeALS.
if (typeof globalThis.AsyncLocalStorage !== "function") {
  globalThis.AsyncLocalStorage = AsyncLocalStorage;
}

const requestContext = new AsyncLocalStorage();

/**
 * Vercel/Next platform waitUntil.
 * @see https://nextjs.org/docs/app/api-reference/functions/after#platform-support
 *
 * Next's \`___next_launcher.cjs\` (Vercel Build Output):
 * 1. Reads waitUntil from \`@vercel/request-context\`.get()
 * 2. Runs \`storage.run({ waitUntil }, \u2026)\` via
 *    \`@next/request-context\`[Symbol.for("internal.storage")]
 *
 * That next-context singleton is get-or-create \u2014 if we install one without
 * \`internal.storage\`, the launcher does \`undefined.run(...)\` \u2192
 * "Cannot read properties of undefined (reading 'run')".
 */
const nextRequestContextStorage = new AsyncLocalStorage();
const vercelRequestContextStorage = new AsyncLocalStorage();
const NEXT_REQUEST_CONTEXT_SYMBOL = Symbol.for("@next/request-context");
const VERCEL_REQUEST_CONTEXT_SYMBOL = Symbol.for("@vercel/request-context");
const INTERNAL_STORAGE_FIELD_SYMBOL = Symbol.for("internal.storage");

function ensurePlatformRequestContexts() {
  // Stable singleton object: ___next_launcher captures this reference once via
  // getOrCreateContextSingleton(). Mutate fields so that capture stays valid
  // while always binding to this wrapper module's ALS.
  let nextCtx = globalThis[NEXT_REQUEST_CONTEXT_SYMBOL];
  if (!nextCtx || typeof nextCtx !== "object") {
    nextCtx = {};
    globalThis[NEXT_REQUEST_CONTEXT_SYMBOL] = nextCtx;
  }
  nextCtx.get = function get() {
    return nextRequestContextStorage.getStore();
  };
  nextCtx.run = function run(value, callback) {
    return nextRequestContextStorage.run(value, callback);
  };
  nextCtx[INTERNAL_STORAGE_FIELD_SYMBOL] = nextRequestContextStorage;

  let vercelCtx = globalThis[VERCEL_REQUEST_CONTEXT_SYMBOL];
  if (!vercelCtx || typeof vercelCtx !== "object") {
    vercelCtx = {};
    globalThis[VERCEL_REQUEST_CONTEXT_SYMBOL] = vercelCtx;
  }
  vercelCtx.get = function get() {
    return vercelRequestContextStorage.getStore();
  };
}

ensurePlatformRequestContexts();

function getPlatformWaitUntil() {
  const nextStore = nextRequestContextStorage.getStore();
  if (nextStore && typeof nextStore.waitUntil === "function") {
    return nextStore.waitUntil;
  }
  const vercelStore = vercelRequestContextStorage.getStore();
  return vercelStore && typeof vercelStore.waitUntil === "function"
    ? vercelStore.waitUntil
    : undefined;
}

const MAX_OTEL_SPANS = 500;
const MAX_OTEL_BYTES = 1_048_576; // 1 MB compressed spirit / total JSON budget
const MAX_OTEL_ATTR_BYTES = 16_384;

/** AWS Lambda Runtime API \u2014 not tenant/user fetch; drop if @vercel/otel instruments it. */
function isLambdaRuntimeApiUrl(url) {
  if (typeof url !== "string" || url.length === 0) return false;
  if (url.indexOf("/2018-06-01/runtime/invocation/") !== -1) return true;
  // Avoid RegExp here: this file is emitted inside a template literal.
  if (url.indexOf("://169.254.") !== -1 && url.indexOf(":9001/") !== -1) return true;
  if (url.indexOf("://127.0.0.1:9001/") !== -1) return true;
  return false;
}

function spanHttpUrl(span) {
  if (!span || typeof span !== "object") return "";
  if (typeof span.name === "string" && isLambdaRuntimeApiUrl(span.name)) {
    return span.name;
  }
  const attrs = span.attributes;
  if (!Array.isArray(attrs)) return "";
  for (let i = 0; i < attrs.length; i++) {
    const a = attrs[i];
    if (!a || (a.key !== "http.url" && a.key !== "url.full")) continue;
    const v = a.value && a.value.stringValue;
    if (typeof v === "string") return v;
  }
  return "";
}

function stripLambdaRuntimeApiSpans(resourceSpans) {
  if (!Array.isArray(resourceSpans)) return resourceSpans;
  const out = [];
  for (const rs of resourceSpans) {
    if (!rs || typeof rs !== "object") continue;
    const scopes = rs.scopeSpans;
    if (!Array.isArray(scopes)) {
      out.push(rs);
      continue;
    }
    const nextScopes = [];
    for (const ss of scopes) {
      if (!ss || typeof ss !== "object") continue;
      const spans = ss.spans;
      if (!Array.isArray(spans)) {
        nextScopes.push(ss);
        continue;
      }
      const kept = [];
      for (let i = 0; i < spans.length; i++) {
        if (!isLambdaRuntimeApiUrl(spanHttpUrl(spans[i]))) kept.push(spans[i]);
      }
      if (kept.length === 0) continue;
      if (kept.length === spans.length) {
        nextScopes.push(ss);
      } else {
        const copy = Object.assign({}, ss);
        copy.spans = kept;
        nextScopes.push(copy);
      }
    }
    if (nextScopes.length === 0) continue;
    const copy = Object.assign({}, rs);
    copy.scopeSpans = nextScopes;
    out.push(copy);
  }
  return out;
}

function createOtelSpanBuffer() {
  const state = {
    resourceSpans: [],
    spanCount: 0,
    byteCount: 0,
    truncated: false,
    getModule: null,
  };
  function countSpansInResourceSpans(resourceSpans) {
    let n = 0;
    if (!Array.isArray(resourceSpans)) return 0;
    for (const rs of resourceSpans) {
      const scopes = rs && rs.scopeSpans;
      if (!Array.isArray(scopes)) continue;
      for (const ss of scopes) {
        if (Array.isArray(ss.spans)) n += ss.spans.length;
      }
    }
    return n;
  }
  function trimHeavyAttributes(resourceSpans) {
    if (!Array.isArray(resourceSpans)) return resourceSpans;
    for (const rs of resourceSpans) {
      const scopes = rs && rs.scopeSpans;
      if (!Array.isArray(scopes)) continue;
      for (const ss of scopes) {
        if (!Array.isArray(ss.spans)) continue;
        for (const span of ss.spans) {
          if (!Array.isArray(span.attributes)) continue;
          const kept = [];
          for (const attr of span.attributes) {
            try {
              const size = Buffer.byteLength(JSON.stringify(attr), "utf8");
              if (size > MAX_OTEL_ATTR_BYTES) {
                state.truncated = true;
                continue;
              }
              kept.push(attr);
            } catch {
              state.truncated = true;
            }
          }
          span.attributes = kept;
        }
      }
    }
    return resourceSpans;
  }
  return {
    reportSpans(data) {
      if (data == null) return;
      let payload = data;
      if (typeof data === "string") {
        try {
          payload = JSON.parse(data);
        } catch {
          return;
        }
      }
      const resourceSpans = payload && payload.resourceSpans;
      if (!Array.isArray(resourceSpans) || resourceSpans.length === 0) return;
      const withoutRuntimeApi = stripLambdaRuntimeApiSpans(resourceSpans);
      if (withoutRuntimeApi.length === 0) return;
      const nextCount = countSpansInResourceSpans(withoutRuntimeApi);
      if (nextCount === 0) return;
      if (state.spanCount >= MAX_OTEL_SPANS) {
        state.truncated = true;
        return;
      }
      const trimmed = trimHeavyAttributes(withoutRuntimeApi);
      let serialized;
      try {
        serialized = JSON.stringify(trimmed);
      } catch {
        state.truncated = true;
        return;
      }
      const bytes = Buffer.byteLength(serialized, "utf8");
      if (state.byteCount + bytes > MAX_OTEL_BYTES) {
        state.truncated = true;
        return;
      }
      if (state.spanCount + nextCount > MAX_OTEL_SPANS) {
        state.truncated = true;
        return;
      }
      for (const rs of trimmed) state.resourceSpans.push(rs);
      state.spanCount += nextCount;
      state.byteCount += bytes;
    },
    setGetModuleTiming(timing) {
      state.getModule = timing;
    },
    snapshot() {
      const resourceSpans = state.resourceSpans.slice();
      if (state.getModule && typeof state.getModule.durationMs === "number") {
        const startNano = String(BigInt(state.getModule.startMs) * 1000000n);
        const endNano = String(
          BigInt(state.getModule.startMs + Math.max(0, state.getModule.durationMs)) *
            1000000n,
        );
        // Unique ids per emit \u2014 a fixed spanId collided across multiplexed
        // requests in the same invocation and broke Trace selection.
        const traceId = crypto.randomBytes(16).toString("hex");
        const spanId = crypto.randomBytes(8).toString("hex");
        resourceSpans.push({
          resource: {
            attributes: [
              {
                key: "service.name",
                value: { stringValue: "easel-handler" },
              },
            ],
          },
          scopeSpans: [
            {
              scope: { name: "easel.handler" },
              spans: [
                {
                  traceId: traceId,
                  spanId: spanId,
                  name: "easel.handler.get_module",
                  kind: 1,
                  startTimeUnixNano: startNano,
                  endTimeUnixNano: endNano,
                  attributes: [
                    {
                      key: "easel.span",
                      value: { stringValue: "handler.get_module" },
                    },
                    {
                      key: "coldStart",
                      value: { boolValue: state.getModule.coldStart === true },
                    },
                  ],
                },
              ],
            },
          ],
        });
      }
      return {
        resourceSpans,
        spanCount:
          state.spanCount +
          (state.getModule && typeof state.getModule.durationMs === "number"
            ? 1
            : 0),
        truncated: state.truncated,
        byteCount: state.byteCount,
      };
    },
  };
}

/**
 * Provide waitUntil + Vercel OTEL request context for the request, then await
 * tracked promises after the response (same lifetime extension as Vercel waitUntil).
 *
 * Installs both \`@vercel/request-context\` (so ___next_launcher forwards
 * waitUntil and \`@vercel/otel\` can call telemetry.reportSpans) and
 * \`@next/request-context\` (so getBuiltinRequestContext / non-launcher
 * handlers see waitUntil).
 *
 * @param callback
 * @param meta {{ headers?: Record<string, string>, url?: string, otelBuffer?: ReturnType<typeof createOtelSpanBuffer>, platformToken?: string }}
 */
async function withNextRequestWaitUntil(callback, meta) {
  ensurePlatformRequestContexts();
  const waitUntilPromises = [];
  const headers = (meta && meta.headers) || {};
  const url = (meta && meta.url) || "";
  const otelBuffer = meta && meta.otelBuffer;
  const platformToken = meta && meta.platformToken;

  function trackPromise(promise) {
    if (!promise || typeof promise.then !== "function") return;
    // Attach catch immediately so rejected after() tasks never become
    // Runtime.UnhandledPromiseRejection before we allSettled.
    waitUntilPromises.push(
      Promise.resolve(promise).catch((err) => {
        console.error("[handler] waitUntil rejected:", err);
      }),
    );
  }

  function waitUntil(promiseOrFunc) {
    // Platform contract matches Vercel: extend lifetime for an already-running
    // Promise. Function form (used by @vercel/otel) is invoked immediately \u2014
    // work is not deferred until after the response.
    const promise =
      typeof promiseOrFunc === "function" ? promiseOrFunc() : promiseOrFunc;
    trackPromise(promise);
  }

  // Clone so we can add BotID OIDC without mutating user-visible request headers.
  const contextHeaders = { ...headers };
  const trimmedPlatformToken =
    typeof platformToken === "string" && platformToken.trim()
      ? platformToken.trim()
      : undefined;
  if (trimmedPlatformToken) {
    contextHeaders["x-vercel-oidc-token"] = trimmedPlatformToken;
  }

  // Vercel function path: bind getCache() to a per-invoke JWT client.
  // createInvokeRuntimeCache is installed by the Runtime Cache bootstrap.
  const invokeCache = trimmedPlatformToken
    ? createInvokeRuntimeCache(trimmedPlatformToken)
    : undefined;

  const store = {
    waitUntil,
    ...(invokeCache ? { cache: invokeCache } : {}),
    headers: contextHeaders,
    url,
    platformToken: trimmedPlatformToken,
    /**
     * botid \`checkBotId()\` requires this hook on Vercel request context.
     * Easel Basic PoW does not apply BotID Set-Cookie side effects.
     */
    mutateResponseHeadersBeforeFlush(_mutator) {},
    telemetry: {
      reportSpans(data) {
        if (otelBuffer && typeof otelBuffer.reportSpans === "function") {
          otelBuffer.reportSpans(data);
        }
      },
    },
  };

  // Keep ALS active through deferred OTEL flush + waitUntil settlement.
  // @vercel/otel registers waitUntil(async () => { race(rootEnd, 50ms); forceFlush() })
  // when the *root span starts*. On long requests that often hits the 50ms timeout
  // and exports only early spans. We forceFlush again after the handler callback,
  // but *after* yielding a macrotask so Next can end BaseServer.handleRequest
  // (otherwise that root span leaks into the next warm invoke's flush). Settle
  // waitUntil while ALS is still live so telemetry.reportSpans can resolve.
  const result = await vercelRequestContextStorage.run(store, async () => {
    const out = await nextRequestContextStorage.run(store, callback);

    // Let Next's request teardown (root span.end) run before we export.
    await new Promise((resolve) => setImmediate(resolve));

    async function forceFlushOtel() {
      try {
        const resolvePaths = [];
        if (typeof __dirname === "string") resolvePaths.push(__dirname);
        if (typeof process.cwd === "function") {
          let dir = process.cwd();
          for (let i = 0; i < 8; i++) {
            resolvePaths.push(dir);
            const parent = path.dirname(dir);
            if (parent === dir) break;
            dir = parent;
          }
        }
        let otelApi = null;
        for (let i = 0; i < resolvePaths.length; i++) {
          try {
            otelApi = require(
              require.resolve("@opentelemetry/api", { paths: [resolvePaths[i]] }),
            );
            break;
          } catch (_) {}
        }
        if (otelApi && otelApi.trace) {
          const provider = otelApi.trace.getTracerProvider();
          const delegate =
            provider && typeof provider.getDelegate === "function"
              ? provider.getDelegate()
              : provider;
          if (delegate && typeof delegate.forceFlush === "function") {
            await delegate.forceFlush();
          }
        }
      } catch (err) {
        console.error("[handler] OTEL forceFlush after request failed:", err);
      }
    }

    await forceFlushOtel();
    if (waitUntilPromises.length > 0) {
      await Promise.allSettled(waitUntilPromises);
    }
    // Spans that ended while waitUntil tasks ran (or during the first flush's
    // exporter path) land in a final export before we leave ALS.
    await forceFlushOtel();
    return out;
  });

  return result;
}

const LAMBDA_INSTANCE_ID = crypto.randomUUID();
let coldStartPending = true;

function claimColdStart() {
  const coldStart = coldStartPending;
  coldStartPending = false;
  return coldStart;
}

if (${isEdgeRuntime ? "true" : "false"} && typeof globalThis.self === "undefined") {
  globalThis.self = globalThis;
}
if (${isEdgeRuntime ? "true" : "false"} && typeof globalThis.require === "undefined") {
  globalThis.require = require;
}

function bootstrapBundledEnv() {
  if (process.env.EASEL_ENV_BOOTSTRAP_MODE !== "bundle-v1") return;
  const keyB64 = process.env.EASEL_ENV_BUNDLE_KEY;
  const relPath = process.env.EASEL_ENV_BUNDLE_PATH || ".easel/.env.encrypted";
  if (!keyB64 || typeof keyB64 !== "string") {
    throw new Error("EASEL_ENV_BUNDLE_KEY is required when bundle bootstrap mode is enabled");
  }
  const absPath = path.isAbsolute(relPath) ? relPath : path.join(__dirname, relPath);
  const payloadRaw = fs.readFileSync(absPath, "utf8");
  const payload = JSON.parse(payloadRaw);
  if (!payload || payload.v !== 1 || payload.alg !== "aes-256-gcm") {
    throw new Error("Invalid bundled env payload format");
  }
  const key = Buffer.from(keyB64, "base64");
  const iv = Buffer.from(payload.iv, "base64");
  const ciphertext = Buffer.from(payload.ciphertext, "base64");
  const tag = Buffer.from(payload.tag, "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(tag);
  const plaintext = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]).toString("utf8");
  const envObj = JSON.parse(plaintext);
  if (envObj == null || typeof envObj !== "object" || Array.isArray(envObj)) {
    throw new Error("Bundled env payload did not decrypt to an object");
  }
  for (const [k, v] of Object.entries(envObj)) {
    if (typeof v === "string") {
      process.env[k] = v;
    }
  }
}

try {
  bootstrapBundledEnv();
  if (process.env.EASEL_ENV_BOOTSTRAP_MODE === "bundle-v1") {
    process.env.EASEL_ENV_BOOTSTRAP_STATUS = "ok";
  }
} catch (err) {
  process.env.EASEL_ENV_BOOTSTRAP_STATUS = "error";
  process.env.EASEL_ENV_BOOTSTRAP_ERROR =
    err instanceof Error ? err.message : String(err);
  throw err;
}

${runtimeCacheBootstrap}

function safeSerialize(value) {
  if (typeof value === "string") return value;
  if (value instanceof Error) {
    const out = {
      name: value.name,
      message: value.message,
      stack: value.stack,
    };
    try {
      for (const k of Object.keys(value)) {
        if (!Object.prototype.hasOwnProperty.call(out, k)) {
          out[k] = value[k];
        }
      }
    } catch (_) {}
    const c = value.cause;
    if (c instanceof Error) {
      out.cause = {
        name: c.name,
        message: c.message,
        stack: c.stack,
      };
      try {
        for (const k of Object.keys(c)) {
          if (!Object.prototype.hasOwnProperty.call(out.cause, k)) {
            out.cause[k] = c[k];
          }
        }
      } catch (_) {}
    } else if (c !== undefined && c !== null) {
      try {
        out.cause = JSON.parse(JSON.stringify(c));
      } catch (_) {
        out.cause = String(c);
      }
    }
    try {
      return JSON.stringify(out);
    } catch {
      return String(value);
    }
  }
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
}

const MAX_LOG_LINES = 256;
const MAX_LOG_LINE_BYTES = 256 * 1024;
const MAX_LOG_TOTAL_BYTES = 1024 * 1024;

function log(level, message, fields = {}) {
  const ctx = requestContext.getStore();
  const entry = {
    timestamp: new Date().toISOString(),
    kind: "function_log",
    level,
    message,
    requestId: ctx?.requestId ?? null,
    tenantId: ctx?.tenantId ?? null,
    projectId: ctx?.projectId ?? null,
    method: ctx?.method ?? null,
    path: ctx?.path ?? null,
    ...fields,
  };
  if (ctx && ctx.logCollector) {
    ctx.logCollector.push(entry);
    return;
  }
  process.stdout.write(JSON.stringify(entry) + "\\n");
}

function truncateUtf8ToMaxBytes(value, maxBytes) {
  const buf = Buffer.from(value, "utf8");
  if (buf.length <= maxBytes) {
    return { value, originalBytes: buf.length, storedBytes: buf.length, truncated: false };
  }
  const sliced = buf.subarray(0, Math.max(0, maxBytes));
  return {
    value: sliced.toString("utf8"),
    originalBytes: buf.length,
    storedBytes: sliced.length,
    truncated: true,
  };
}

function createLogCollector() {
  const state = {
    logs: [],
    totalBytes: 0,
    droppedLines: 0,
    droppedBytes: 0,
    truncated: false,
  };
  return {
    push(entry) {
      if (state.logs.length >= MAX_LOG_LINES) {
        state.droppedLines += 1;
        state.droppedBytes += Buffer.byteLength(JSON.stringify(entry), "utf8");
        state.truncated = true;
        return;
      }
      const serialized = JSON.stringify(entry);
      const perLine = truncateUtf8ToMaxBytes(serialized, MAX_LOG_LINE_BYTES);
      if (perLine.truncated) {
        state.truncated = true;
        state.droppedBytes += perLine.originalBytes - perLine.storedBytes;
      }
      const remainingBudget = MAX_LOG_TOTAL_BYTES - state.totalBytes;
      if (remainingBudget <= 0) {
        state.droppedLines += 1;
        state.droppedBytes += perLine.storedBytes;
        state.truncated = true;
        return;
      }
      if (perLine.storedBytes > remainingBudget) {
        const totalLimited = truncateUtf8ToMaxBytes(perLine.value, remainingBudget);
        if (totalLimited.storedBytes <= 0) {
          state.droppedLines += 1;
          state.droppedBytes += perLine.storedBytes;
          state.truncated = true;
          return;
        }
        state.logs.push(totalLimited.value);
        state.totalBytes += totalLimited.storedBytes;
        state.droppedLines += 1;
        state.droppedBytes += perLine.storedBytes - totalLimited.storedBytes;
        state.truncated = true;
        return;
      }
      state.logs.push(perLine.value);
      state.totalBytes += perLine.storedBytes;
    },
    snapshot() {
      return {
        logs: state.logs.slice(),
        totalLines: state.logs.length,
        totalBytes: state.totalBytes,
        droppedLines: state.droppedLines,
        droppedBytes: state.droppedBytes,
        truncated: state.truncated,
      };
    },
  };
}

const originalConsoleLog = console.log.bind(console);
const originalConsoleError = console.error.bind(console);
function isPlainObject(value) {
  return (
    value != null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Error)
  );
}
function tryLogWithContext(level, args) {
  const ctx = requestContext.getStore();
  if (!ctx) return false;
  if (!args || args.length === 0) return false;

  // Support: console.log("message", { ...fields })
  if (typeof args[0] === "string") {
    const message = args[0];
    const fields =
      args.length >= 2 && isPlainObject(args[1]) ? args[1] : {};
    if (Object.keys(fields).length > 0) {
      log(level, message, fields);
    } else {
      log(level, args.map(safeSerialize).join(" "));
    }
    return true;
  }

  // Non-string first arg: serialize the first arg as message.
  log(level, args.map(safeSerialize).join(" "));
  return true;
}

console.log = (...args) => {
  if (tryLogWithContext("info", args)) return;
  originalConsoleLog(...args);
};
console.error = (...args) => {
  if (tryLogWithContext("error", args)) return;
  originalConsoleError(...args);
};

const HTTP_METHODS = ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS", "HEAD"];

let userModulePromise = null;
function getModule() {
  if (!userModulePromise) {
    userModulePromise = import(${handlerPath}).then(function (m) { return m || {}; });
  }
  return userModulePromise;
}

function normalizeStatus(status) {
  if (typeof status === "number" && status >= 100 && status < 600) return status;
  if (status === 0) return 502;
  return 200;
}

function normalizeChunkToString(chunk) {
  if (chunk == null) return "";
  if (Buffer.isBuffer(chunk)) return chunk.toString("utf8");
  if (chunk instanceof Uint8Array || ArrayBuffer.isView(chunk)) return Buffer.from(chunk).toString("utf8");
  if (typeof chunk === "string") return chunk;
  return String(chunk);
}

function getResponseHeaders(response) {
  const out = {};
  function addHeader(value, key) {
    const k = key.toLowerCase();
    if (k === "set-cookie") return; // prefer getSetCookie below
    var existing = out[k];
    if (existing === undefined) {
      out[k] = value;
    } else if (Array.isArray(existing)) {
      existing.push(value);
    } else {
      out[k] = [existing, value];
    }
  }
  const headers = response && response.headers;
  if (headers && typeof headers.getSetCookie === "function") {
    var cookies = headers.getSetCookie();
    if (cookies.length === 1) out["set-cookie"] = cookies[0];
    else if (cookies.length > 1) out["set-cookie"] = cookies;
  }
  if (headers && typeof headers.forEach === "function") {
    headers.forEach(addHeader);
    return out;
  }
  if (headers && typeof headers === "object") {
    Object.entries(headers).forEach(function (entry) {
      const key = entry[0];
      const value = entry[1];
      if (value === undefined) return;
      if (String(key).toLowerCase() === "set-cookie") {
        if (Array.isArray(value)) out["set-cookie"] = value.map(String);
        else out["set-cookie"] = String(value);
        return;
      }
      if (Array.isArray(value)) {
        value.forEach(function (v) { addHeader(String(v), key); });
      } else {
        addHeader(String(value), key);
      }
    });
  }
  return out;
}

function responseToLambda(response) {
  const responseHeaders = getResponseHeaders(response);
  return response.text().then(function (body) {
    return {
      statusCode: normalizeStatus(response.status),
      headers: responseHeaders,
      body: body,
    };
  });
}

async function runBufferedHandler(event, context) {
  if (context && typeof context === "object") {
    context.callbackWaitsForEmptyEventLoop = false;
  }
  const otelBuffer = createOtelSpanBuffer();
  const coldStart = claimColdStart();
  const getModuleStarted = Date.now();
  const mod = await getModule();
  otelBuffer.setGetModuleTiming({
    startMs: getModuleStarted,
    durationMs: Date.now() - getModuleStarted,
    coldStart,
  });
  const meta = (event && event.meta != null && typeof event.meta === "object") ? event.meta : {};
  const hasMetadataHandler = typeof mod.getRequestHandlerWithMetadata === "function";
  const handler = hasMetadataHandler
    ? await Promise.resolve(mod.getRequestHandlerWithMetadata(meta))
    : (mod.default !== undefined ? mod.default : mod);
  const isV2 = event.requestContext && event.requestContext.http;
  const method = isV2 ? event.requestContext.http.method : event.httpMethod || "GET";
  const normalizedHeaders = {};
  if (event.headers) {
    Object.entries(event.headers).forEach(function (entry) {
      normalizedHeaders[entry[0].toLowerCase()] = entry[1];
    });
  }
  if (Array.isArray(event.cookies) && event.cookies.length) {
    var fromArr = event.cookies.join("; ");
    normalizedHeaders["cookie"] = normalizedHeaders["cookie"]
      ? normalizedHeaders["cookie"] + "; " + fromArr
      : fromArr;
  }
  const queryParams = { ...(event.queryStringParameters || {}) };
  const originalPath = normalizedHeaders["x-router-original-path"];
  const pathFromEvent = isV2 ? event.rawPath || event.path || "/" : event.path || "/";
  const path = (originalPath && originalPath.trim())
    ? (originalPath.trim().startsWith("/") ? originalPath.trim() : "/" + originalPath.trim())
    : pathFromEvent;
  const host = event.headers && (event.headers.host || event.headers["host"]) || "localhost";
  const url = new URL(path, "http://" + host);
  Object.entries(queryParams).forEach(function (entry) { url.searchParams.set(entry[0], entry[1]); });
  let bodyBuffer = null;
  if (event.body) {
    bodyBuffer = event.isBase64Encoded ? Buffer.from(event.body, "base64") : Buffer.from(event.body, "utf8");
  }
  const requestUrl = "http://" + host + url.pathname + url.search;
  const webRequest = new Request(requestUrl, {
    method: method,
    headers: normalizedHeaders,
    body: bodyBuffer && bodyBuffer.length > 0 ? bodyBuffer : undefined,
  });

  const requestIdHeader = normalizedHeaders["x-easel-id"];
  const requestIdFromEvent =
    event && event.requestContext && event.requestContext.http
      ? event.requestContext.http.requestId
      : undefined;
  const requestId =
    typeof requestIdHeader === "string" && requestIdHeader.trim()
      ? requestIdHeader.trim()
      : (typeof requestIdFromEvent === "string" && requestIdFromEvent.trim()
        ? requestIdFromEvent.trim()
          : "invoke-" + Date.now() + "-" + Math.random().toString(36).slice(2, 11));

  requestContext.enterWith({
    requestId,
    tenantId: normalizedHeaders["x-workspace-id"] || null,
    projectId: normalizedHeaders["x-project-id"] || null,
    method: method,
    path: url.pathname,
  });

  const platformTokenRaw = normalizedHeaders["x-easel-platform-token"];
  const platformToken =
    typeof platformTokenRaw === "string" && platformTokenRaw.trim()
      ? platformTokenRaw.trim()
      : undefined;
  delete normalizedHeaders["x-easel-platform-token"];

  const waitUntilMeta = {
    headers: normalizedHeaders,
    url: requestUrl,
    otelBuffer,
    platformToken,
  };

  console.log("[handler] reconstructed request:", JSON.stringify({
    method: method,
    url: requestUrl,
    path: url.pathname,
    query: queryParams,
    headers: normalizedHeaders,
    bodyLength: bodyBuffer ? bodyBuffer.length : 0,
  }));

  if (HTTP_METHODS.includes(method) && typeof handler[method] === "function") {
    return withNextRequestWaitUntil(async () => {
      var response = await Promise.resolve(
        handler[method](webRequest, { waitUntil: getPlatformWaitUntil() })
      );
      return responseToLambda(response);
    }, waitUntilMeta);
  }
  if (handler && typeof handler.fetch === "function") {
    return withNextRequestWaitUntil(async () => {
      var response = await handler.fetch(webRequest, {
        ...context,
        waitUntil: getPlatformWaitUntil(),
      });
      return responseToLambda(response);
    }, waitUntilMeta);
  }
  if (${isEdgeRuntime ? "true" : "false"} && typeof handler === "function") {
    return withNextRequestWaitUntil(async () => {
      const edgeResult = await Promise.resolve(
        handler(webRequest, {
          waitUntil(promise) {
            const waitUntil = getPlatformWaitUntil();
            if (typeof waitUntil === "function") waitUntil(promise);
          },
        })
      );
      return responseToLambda(edgeResult);
    }, waitUntilMeta);
  }
  if (${useWebApi ? "true" : "false"} && typeof handler === "function") {
    return withNextRequestWaitUntil(async () => {
      const response = await Promise.resolve(
        handler(webRequest, { waitUntil: getPlatformWaitUntil() })
      );
      return responseToLambda(response);
    }, waitUntilMeta);
  }
  if (typeof handler !== "function") {
    throw new TypeError("Handler must export a function (req, res), an object with fetch(request), or named GET/POST/etc. Got: " + typeof handler);
  }
  return withNextRequestWaitUntil(async () => {
    return runNodeStyleHandler(handler, method, url, normalizedHeaders, queryParams, bodyBuffer);
  }, waitUntilMeta);
}

function runNodeStyleHandler(handler, method, url, normalizedHeaders, queryParams, bodyBuffer) {
  return new Promise(function (resolve, reject) {
    var _bodyParsed, cookiesObj;
    var ended = false;
    var _finished = false;
    var _destroyed = false;
    var _errored = null;
    function getParsedBody() {
      if (_bodyParsed !== undefined) return _bodyParsed;
      if (!bodyBuffer || bodyBuffer.length === 0) return undefined;
      var ct = (normalizedHeaders["content-type"] || "").toLowerCase();
      var text = bodyBuffer.toString("utf8");
      try {
        if (ct.indexOf("application/json") !== -1) return _bodyParsed = JSON.parse(text);
        if (ct.indexOf("application/x-www-form-urlencoded") !== -1) return _bodyParsed = Object.fromEntries(new URLSearchParams(text));
        if (ct.indexOf("text/plain") !== -1) return _bodyParsed = text;
        if (ct.indexOf("application/octet-stream") !== -1) return _bodyParsed = bodyBuffer;
      } catch (e) {
        if (ct.indexOf("application/json") !== -1) throw e;
      }
      return _bodyParsed = undefined;
    }
    function getCookies() {
      if (cookiesObj !== undefined) return cookiesObj;
      cookiesObj = {};
      var cookieHeader = normalizedHeaders["cookie"];
      if (cookieHeader) {
        cookieHeader.split(";").forEach(function (part) {
          var eq = part.indexOf("=");
          if (eq > 0) cookiesObj[part.slice(0, eq).trim()] = part.slice(eq + 1).trim();
        });
      }
      return cookiesObj;
    }

    var mockSocket = new Proxy({}, {
      get: function (_target, prop) {
        if (prop === "encrypted") return normalizedHeaders["x-forwarded-proto"] === "https";
        if (prop === "remoteAddress") return (normalizedHeaders["x-forwarded-for"] || "127.0.0.1").split(",")[0].trim();
        if (prop === "destroy") return function () {};
        if (prop === "on" || prop === "once" || prop === "removeListener" || prop === "removeAllListeners" || prop === "addListener") return function () { return mockSocket; };
        if (prop === "setTimeout") return function () { return mockSocket; };
        return undefined;
      }
    });

    var bodyPushed = false;
    var req = Object.assign(
      new Readable({ read: function () { if (!bodyPushed) { bodyPushed = true; if (bodyBuffer) this.push(bodyBuffer); this.push(null); } } }),
      { method: method, url: url.pathname + url.search, headers: normalizedHeaders, query: queryParams, socket: mockSocket, connection: mockSocket }
    );
    Object.defineProperty(req, "body", { get: getParsedBody, set: function (v) { _bodyParsed = v; }, enumerable: true, configurable: true });
    Object.defineProperty(req, "cookies", { get: getCookies, set: function (v) { cookiesObj = v; }, enumerable: true, configurable: true });
    var statusCode = 200, statusMessage = "", headers = {}, headersSent = false, resolved = false;
    var body = "";
    function finishRes() {
      if (resolved) return;
      resolved = true;
      var out = {};
      Object.entries(headers).forEach(function (e) { out[e[0]] = e[1]; });
      resolve({ statusCode: statusCode || 200, headers: out, body: body, streaming: false });
      res.emit("finish");
      res.emit("close");
    }
    var res = Object.assign(new EventEmitter(), {
      socket: mockSocket,
      connection: mockSocket,
      setHeader: function (k, v) { if (!headersSent) headers[k.toLowerCase()] = v; return res; },
      getHeader: function (k) { return headers[k.toLowerCase()]; },
      removeHeader: function (k) { delete headers[k.toLowerCase()]; },
      getHeaders: function () {
        var out = {};
        Object.entries(headers).forEach(function (e) { out[e[0]] = e[1]; });
        return out;
      },
      appendHeader: function (k, v) {
        if (!headersSent) {
          var l = k.toLowerCase();
          headers[l] = headers[l] ? (Array.isArray(headers[l]) ? headers[l].concat(v) : [headers[l], v]) : v;
        }
        return res;
      },
      hasHeader: function (k) { return k.toLowerCase() in headers; },
      getHeaderNames: function () { return Object.keys(headers); },
      writeHead: function (code, statusMessageOrHeaders, maybeHeaders) {
        if (!headersSent) {
          statusCode = code;
          var h = maybeHeaders;
          if (typeof statusMessageOrHeaders === "string") {
            statusMessage = statusMessageOrHeaders;
          } else if (statusMessageOrHeaders && typeof statusMessageOrHeaders === "object") {
            h = statusMessageOrHeaders;
          }
          if (h) Object.entries(h).forEach(function (e) { headers[e[0].toLowerCase()] = e[1]; });
          headersSent = true;
        }
        return res;
      },
      flushHeaders: function () {
        headersSent = true;
        return res;
      },
      write: function (chunk, encodingOrCallback, maybeCallback) {
        headersSent = true;
        var callback = typeof encodingOrCallback === "function" ? encodingOrCallback : maybeCallback;
        body += normalizeChunkToString(chunk);
        if (callback) callback();
        return true;
      },
      end: function (chunk, encodingOrCallback, maybeCallback) {
        if (ended) return res;
        var callback = typeof encodingOrCallback === "function" ? encodingOrCallback : maybeCallback;
        if (chunk) body += normalizeChunkToString(chunk);
        _finished = true;
        if (!resolved) { finishRes(); }
        if (callback) callback();
        return res;
      },
      destroy: function (err) {
        _destroyed = true;
        if (err) _errored = err;
        if (!resolved) { res.emit("close"); reject(err || new Error("Response destroyed")); }
        return res;
      },
      flush: function () {},
      cork: function () {},
      uncork: function () {},
      _implicitHeader: function () {},
      setTimeout: function () { return res; },
      addTrailers: function () {},
      status: function (c) { statusCode = c; return res; },
      send: function (val) {
        if (typeof val === "object" && val !== null && !Buffer.isBuffer(val) && !(val instanceof Uint8Array)) {
          if (!headers["content-type"]) headers["content-type"] = "application/json";
          body = JSON.stringify(val);
        } else {
          body = val == null ? "" : normalizeChunkToString(val);
        }
        finishRes(); return res;
      },
      json: function (obj) { headers["content-type"] = "application/json"; body = JSON.stringify(obj); finishRes(); return res; },
      redirect: function (a, b) { statusCode = typeof a === "number" ? a : 307; headers["location"] = typeof a === "number" ? b : a; finishRes(); return res; },
    });
    Object.defineProperty(res, "statusCode", { get: function () { return statusCode; }, set: function (v) { statusCode = v; }, enumerable: true, configurable: true });
    Object.defineProperty(res, "statusMessage", { get: function () { return statusMessage; }, set: function (v) { statusMessage = v; }, enumerable: true, configurable: true });
    Object.defineProperty(res, "headersSent", { get: function () { return headersSent; }, enumerable: true, configurable: true });
    Object.defineProperty(res, "writableFinished", { get: function () { return _finished; }, enumerable: true, configurable: true });
    Object.defineProperty(res, "finished", { get: function () { return _finished; }, set: function (v) { _finished = v; }, enumerable: true, configurable: true });
    Object.defineProperty(res, "destroyed", { get: function () { return _destroyed; }, enumerable: true, configurable: true });
    Object.defineProperty(res, "errored", { get: function () { return _errored; }, enumerable: true, configurable: true });
    Object.defineProperty(res, "writable", { get: function () { return !ended && !_destroyed; }, enumerable: true, configurable: true });
    req.on("error", reject);
    res.on("error", reject);
    // Next app-page/app-route templates: handler(req, res, { waitUntil })
    try {
      handler(req, res, { waitUntil: getPlatformWaitUntil() });
    } catch (e) {
      reject(e);
    }
  });
}

async function easelPlatformHandler(event, context) {
  return runBufferedHandler(event, context);
}

/** Fluid / BUFFERED: plain async handler (no streamifyResponse). */
module.exports.handler = async function handler(event, context) {
  return easelPlatformHandler(event, context);
};
`;
}

// packages/build-tools/src/utils.ts
function resolveVercelOutputDir(inputDir) {
  const expandedDir = inputDir === "~" || inputDir.startsWith("~/") || inputDir.startsWith("~\\") ? path2.join(os.homedir(), inputDir.slice(1)) : inputDir;
  const resolvedDir = path2.resolve(expandedDir);
  const normalized = resolvedDir.replace(/\\/g, "/");
  if (normalized.endsWith("/.vercel/output") || normalized.endsWith("\\.vercel\\output")) {
    return resolvedDir;
  } else if (normalized.endsWith("/.next/output") || normalized.endsWith("\\.next\\output")) {
    return resolvedDir;
  } else if (normalized.endsWith("/.vercel") || normalized.endsWith("\\.vercel")) {
    return path2.join(resolvedDir, "output");
  } else if (normalized.endsWith("/.next") || normalized.endsWith("\\.next")) {
    return path2.join(resolvedDir, "output");
  } else {
    const vercelOutputPath = path2.join(resolvedDir, ".vercel", "output");
    const nextOutputPath = path2.join(resolvedDir, ".next", "output");
    if (fs2.existsSync(vercelOutputPath)) {
      return vercelOutputPath;
    } else if (fs2.existsSync(nextOutputPath)) {
      return nextOutputPath;
    } else {
      return vercelOutputPath;
    }
  }
}
function scanFunctions(dir, baseDir) {
  const functions = [];
  const seenPaths = /* @__PURE__ */ new Set();
  const hashByDir = /* @__PURE__ */ new Map();
  function scanRecursive(currentDir, currentBaseDir) {
    if (!fs2.existsSync(currentDir)) {
      return;
    }
    let realPath;
    try {
      realPath = fs2.realpathSync(currentDir);
    } catch {
      return;
    }
    if (seenPaths.has(realPath)) {
      return;
    }
    seenPaths.add(realPath);
    const entries = fs2.readdirSync(currentDir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path2.join(currentDir, entry.name);
      let resolvedPath = fullPath;
      let isSymlink = false;
      try {
        if (entry.isSymbolicLink()) {
          isSymlink = true;
          resolvedPath = fs2.realpathSync(fullPath);
        }
      } catch {
        continue;
      }
      const isDirectory = entry.isDirectory() || isSymlink && fs2.statSync(resolvedPath).isDirectory();
      if (isDirectory) {
        if (entry.name.endsWith(".func")) {
          const configPath = path2.join(fullPath, ".vc-config.json");
          const configExists = fs2.existsSync(configPath) || isSymlink && fs2.existsSync(path2.join(resolvedPath, ".vc-config.json"));
          if (configExists) {
            const relativePath = path2.relative(currentBaseDir, fullPath);
            const resourceName = "/" + relativePath.split(path2.sep).join("/");
            const actualConfigPath = isSymlink ? path2.join(resolvedPath, ".vc-config.json") : configPath;
            const funcDirPath = path2.resolve(isSymlink ? resolvedPath : fullPath);
            const hashKey = isSymlink ? resolvedPath : fs2.realpathSync(funcDirPath);
            let funcHash;
            if (hashByDir.has(hashKey)) {
              funcHash = hashByDir.get(hashKey);
            } else {
              try {
                funcHash = hashFunctionDirectory(funcDirPath);
              } catch {
                funcHash = void 0;
              }
              hashByDir.set(hashKey, funcHash);
            }
            const originalFuncDir = path2.dirname(fullPath);
            const funcBaseName = path2.basename(fullPath, ".func");
            let prerenderConfigPath;
            let prerenderFallbackPath;
            const prerenderConfigName = funcBaseName + ".prerender-config.json";
            const prerenderConfigFullPath = path2.join(originalFuncDir, prerenderConfigName);
            if (fs2.existsSync(prerenderConfigFullPath)) {
              prerenderConfigPath = path2.resolve(prerenderConfigFullPath);
            }
            if (prerenderConfigPath) {
              try {
                const prerenderConfig = JSON.parse(fs2.readFileSync(prerenderConfigFullPath, "utf8"));
                if (prerenderConfig.fallback) {
                  const fallbackFileName = typeof prerenderConfig.fallback === "string" ? prerenderConfig.fallback : prerenderConfig.fallback.fsPath;
                  if (fallbackFileName) {
                    const fallbackFullPath = path2.join(originalFuncDir, fallbackFileName);
                    if (fs2.existsSync(fallbackFullPath)) {
                      prerenderFallbackPath = path2.resolve(fallbackFullPath);
                    }
                  }
                }
              } catch {
              }
            }
            functions.push({
              resourceName,
              configPath: path2.resolve(actualConfigPath),
              funcDir: funcDirPath,
              hash: funcHash,
              prerenderConfigPath,
              prerenderFallbackPath
            });
          }
        } else {
          scanRecursive(fullPath, currentBaseDir);
        }
      }
    }
  }
  scanRecursive(dir, baseDir);
  return functions;
}
function hashFunctionDirectory(funcDir) {
  const hash = crypto.createHash("sha256");
  const files = [];
  function walkDir(dir, baseDir) {
    if (!fs2.existsSync(dir)) {
      return;
    }
    const entries = fs2.readdirSync(dir, { withFileTypes: true });
    entries.sort(
      (a, b) => a.name.localeCompare(b.name, "en", { numeric: true })
    );
    for (const entry of entries) {
      const fullPath = path2.join(dir, entry.name);
      const relativePath = path2.relative(baseDir, fullPath);
      if (entry.name === ".DS_Store" || entry.name === "__MACOSX" || relativePath.includes("/.DS_Store") || relativePath.includes("/__MACOSX")) {
        continue;
      }
      if (entry.isFile()) {
        try {
          const content = fs2.readFileSync(fullPath);
          files.push({ path: relativePath, content });
        } catch {
        }
      } else if (entry.isDirectory()) {
        walkDir(fullPath, baseDir);
      } else if (entry.isSymbolicLink()) {
        try {
          const resolvedPath = fs2.realpathSync(fullPath);
          if (fs2.statSync(resolvedPath).isFile()) {
            const content = fs2.readFileSync(resolvedPath);
            files.push({ path: relativePath, content });
          } else if (fs2.statSync(resolvedPath).isDirectory()) {
            walkDir(resolvedPath, baseDir);
          }
        } catch {
        }
      }
    }
  }
  walkDir(funcDir, funcDir);
  let handlerFile = "index.js";
  let runtime;
  let deploymentTarget;
  let useWebApi = false;
  const vcConfigPath = path2.join(funcDir, ".vc-config.json");
  if (fs2.existsSync(vcConfigPath)) {
    try {
      const vcConfig = JSON.parse(fs2.readFileSync(vcConfigPath, "utf8"));
      if (vcConfig.entrypoint) {
        handlerFile = vcConfig.entrypoint;
      } else if (vcConfig.handler) {
        handlerFile = vcConfig.handler;
      }
      if (typeof vcConfig.runtime === "string") {
        runtime = vcConfig.runtime;
      }
      if (typeof vcConfig.deploymentTarget === "string") {
        deploymentTarget = vcConfig.deploymentTarget;
      }
      if (vcConfig.useWebApi === true) {
        useWebApi = true;
      }
    } catch {
    }
  }
  const wrapperContent = Buffer.from(
    generateHandlerWrapper(handlerFile, {
      runtime,
      deploymentTarget,
      useWebApi
    }),
    "utf8"
  );
  const normalized = (p) => p.split(path2.sep).join("/");
  const filtered = files.filter((f) => normalized(f.path) !== "handler.js");
  filtered.push({ path: "handler.js", content: wrapperContent });
  files.length = 0;
  files.push(...filtered);
  files.sort((a, b) => a.path.localeCompare(b.path, "en", { numeric: true }));
  for (const file of files) {
    const fileHash = crypto.createHash("sha256").update(file.content).digest("hex");
    const line = `${file.path}:${file.content.length}:${fileHash}
`;
    hash.update(line);
  }
  return hash.digest("hex");
}

// packages/build-tools/src/utils/bundles.ts
import crypto2 from "node:crypto";
import fs3 from "node:fs";
import path3 from "node:path";
var BUNDLES_DIR = "easel-bundles";
var MIB = 1024 * 1024;
var MAX_BUNDLE_UNCOMPRESSED_BYTES = 250 * MIB - 25 * MIB;
var BUNDLE_SIGNATURE_FIELDS = [
  "allowQuery",
  "affinity",
  "architecture",
  "awsLambdaHandler",
  "environment",
  "experimentalResponseStreaming",
  "experimentalTriggers",
  "framework",
  "handler",
  "maxConcurrency",
  "maxDuration",
  "memory",
  "operationType",
  "regions",
  "runtime",
  "runtimeLanguage",
  "shouldAddHelpers",
  "shouldAddSourcemapSupport",
  "shouldDisableAutomaticFetchInstrumentation",
  "supportsCancellation",
  "supportsMultiPayloads",
  "supportsResponseStreaming",
  "supportsWrapper",
  "useWebApi",
  "functionFailoverRegions"
];
function readVcConfig(funcDir) {
  try {
    return JSON.parse(fs3.readFileSync(path3.join(funcDir, ".vc-config.json"), "utf8"));
  } catch {
    return void 0;
  }
}
function fileSize(file) {
  try {
    const stat2 = fs3.lstatSync(file);
    if (stat2.isSymbolicLink()) return Buffer.byteLength(fs3.readlinkSync(file));
    return stat2.isFile() ? stat2.size : void 0;
  } catch {
    return void 0;
  }
}
function functionFiles(funcDir, config, projectRoot, mapped) {
  const files = /* @__PURE__ */ new Map();
  const walk = (dir, rel) => {
    for (const entry of fs3.readdirSync(dir, { withFileTypes: true })) {
      const relPath = path3.posix.join(rel, entry.name);
      if (relPath === ".vc-config.json") continue;
      const full = path3.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!walk(full, relPath)) return false;
        continue;
      }
      const size = fileSize(full);
      if (size === void 0) return false;
      files.set(relPath, { source: full, size });
    }
    return true;
  };
  if (!walk(funcDir, "")) return void 0;
  for (const [inFunction, source] of Object.entries(config.filePathMap ?? {})) {
    let known = mapped.get(source);
    if (!known) {
      const full = path3.resolve(projectRoot, source);
      known = { full, size: fileSize(full) };
      mapped.set(source, known);
    }
    if (known.size === void 0) return void 0;
    files.set(inFunction, { source: known.full, size: known.size });
  }
  return files;
}
function signature(config, handlerDigest) {
  return [...BUNDLE_SIGNATURE_FIELDS.map((field) => JSON.stringify(config[field] ?? null)), handlerDigest].join("|");
}
function sizeWith(bundle, config, files) {
  let bytes = bundle.bytes;
  const mapped = config.filePathMap ?? {};
  for (const [inFunction, file] of files) {
    if (!(inFunction in mapped) && !bundle.ownFiles.has(inFunction)) return void 0;
    const existing = bundle.files.get(inFunction);
    if (existing === void 0) {
      bytes += file.size;
      continue;
    }
    const sameSource = existing.source === file.source;
    const sameOwnFile = bundle.ownFiles.has(inFunction) && sameContent(existing.source, file.source);
    if (!sameSource && !sameOwnFile) return void 0;
    const hash = config.fileHashes?.[inFunction];
    const existingHash = bundle.fileHashes[inFunction];
    if (hash !== void 0 && existingHash !== void 0 && hash !== existingHash) return void 0;
  }
  return bytes;
}
function sameContent(a, b) {
  try {
    return fs3.readFileSync(a).equals(fs3.readFileSync(b));
  } catch {
    return false;
  }
}
function realDir(dir) {
  try {
    return fs3.realpathSync(dir);
  } catch {
    return path3.resolve(dir);
  }
}
function bundleable(funcDir, projectRoot, mapped, maxBundleBytes) {
  const config = readVcConfig(funcDir);
  if (!config || config.experimentalAllowBundling !== true || typeof config.handler !== "string") return void 0;
  const files = functionFiles(funcDir, config, projectRoot, mapped);
  const handler = files?.get(config.handler);
  if (!files || !handler) return void 0;
  const bytes = [...files.values()].reduce((sum, f) => sum + f.size, 0);
  if (bytes >= maxBundleBytes) return void 0;
  const key = signature(config, crypto2.createHash("sha1").update(fs3.readFileSync(handler.source)).digest("hex"));
  return { config, files, bytes, key };
}
function planBundles(outputDir, functions, resourceNameOf, maxBundleBytes = MAX_BUNDLE_UNCOMPRESSED_BYTES) {
  const projectRoot = path3.resolve(outputDir, "..", "..");
  const groups = /* @__PURE__ */ new Map();
  const mapped = /* @__PURE__ */ new Map();
  const byDir = /* @__PURE__ */ new Map();
  for (const info of functions) {
    const dirKey = realDir(info.funcDir);
    let entry;
    if (byDir.has(dirKey)) {
      entry = byDir.get(dirKey);
    } else {
      entry = bundleable(info.funcDir, projectRoot, mapped, maxBundleBytes);
      byDir.set(dirKey, entry);
    }
    if (!entry) continue;
    const { config, files, bytes, key } = entry;
    const candidates = groups.get(key) ?? [];
    groups.set(key, candidates);
    let joined = false;
    for (const bundle of candidates) {
      const size = sizeWith(bundle, config, files);
      if (size === void 0 || size > maxBundleBytes) continue;
      bundle.members.push(info);
      bundle.bytes = size;
      for (const [k, f] of files) if (!bundle.files.has(k)) bundle.files.set(k, f);
      Object.assign(bundle.filePathMap, config.filePathMap ?? {});
      Object.assign(bundle.fileHashes, config.fileHashes ?? {});
      joined = true;
      break;
    }
    if (!joined) {
      const own = new Set([...files.keys()].filter((k) => !(k in (config.filePathMap ?? {}))));
      candidates.push({
        members: [info],
        config,
        representative: info.funcDir,
        ownFiles: own,
        files: new Map(files),
        bytes,
        filePathMap: { ...config.filePathMap },
        fileHashes: { ...config.fileHashes }
      });
    }
  }
  const plan = { bundleOf: /* @__PURE__ */ new Map(), dirs: {} };
  const root = path3.join(outputDir, BUNDLES_DIR);
  fs3.rmSync(root, { recursive: true, force: true });
  for (const bundles of groups.values()) {
    for (const bundle of bundles) {
      if (bundle.members.length < 2) continue;
      const staging = path3.join(root, `staging-${crypto2.randomUUID()}.func`);
      fs3.cpSync(bundle.representative, staging, { recursive: true, verbatimSymlinks: true });
      fs3.writeFileSync(
        path3.join(staging, ".vc-config.json"),
        JSON.stringify({ ...bundle.config, filePathMap: bundle.filePathMap, fileHashes: bundle.fileHashes })
      );
      const id = hashFunctionDirectory(staging);
      const dir = path3.join(root, `${id}.func`);
      fs3.rmSync(dir, { recursive: true, force: true });
      fs3.renameSync(staging, dir);
      plan.dirs[id] = path3.posix.join(BUNDLES_DIR, `${id}.func`);
      for (const member of bundle.members) plan.bundleOf.set(resourceNameOf(member), id);
    }
  }
  return plan;
}

// packages/build-tools/src/commands/generate-manifest.ts
function generateManifest(options) {
  const { vercelOutputDir, output, hostname } = options;
  const baseDir = resolveVercelOutputDir(vercelOutputDir);
  const projectDir = path4.resolve(options.projectDir ?? path4.join(baseDir, "..", ".."));
  const configPath = path4.join(baseDir, "config.json");
  const staticDir = path4.join(baseDir, "static");
  const functionsDir = path4.join(baseDir, "functions");
  let routes = [];
  try {
    routes = parseVercelConfig(configPath);
  } catch (error) {
    console.error(
      `Warning: Failed to parse routes from ${configPath}:`,
      error.message
    );
    console.error("Continuing without routes...");
  }
  let overrides = {};
  try {
    if (fs4.existsSync(configPath)) {
      overrides = parseOverrides(configPath);
    }
  } catch (error) {
    console.warn(
      `Warning: Failed to parse overrides from ${configPath}:`,
      error.message
    );
  }
  let imagesConfig;
  try {
    if (fs4.existsSync(configPath)) {
      imagesConfig = parseImagesConfig(configPath);
    }
  } catch (error) {
    console.warn(
      `Warning: Failed to parse images config from ${configPath}:`,
      error.message
    );
  }
  let scheduleConfig = {};
  try {
    scheduleConfig = parseScheduleConfig(configPath);
  } catch (error) {
    console.warn(`Warning: Failed to read schedules from ${configPath}:`, error.message);
  }
  let fileManifest = [];
  try {
    if (fs4.existsSync(staticDir)) {
      fileManifest = buildFileManifest(staticDir);
    } else {
      console.warn(`Warning: Static directory not found: ${staticDir}`);
    }
  } catch (error) {
    console.error(`Warning: Failed to build file manifest:`, error.message);
  }
  const transformedFileManifest = [];
  const filesWithOverrides = /* @__PURE__ */ new Set();
  for (const [filePath, override] of Object.entries(overrides)) {
    const normalizedFilePath = filePath.startsWith("/") ? filePath : "/" + filePath;
    if (fileManifest.includes(normalizedFilePath)) {
      filesWithOverrides.add(normalizedFilePath);
      if (override.path) {
        const overridePath = override.path.startsWith("/") ? override.path : "/" + override.path;
        const overrideEntry = {
          match: overridePath,
          path: normalizedFilePath
        };
        if (override.contentType) {
          overrideEntry.contentType = override.contentType;
        }
        transformedFileManifest.push(overrideEntry);
      } else if (override.contentType) {
        const contentTypeEntry = {
          match: normalizedFilePath,
          path: normalizedFilePath,
          contentType: override.contentType
        };
        transformedFileManifest.push(contentTypeEntry);
      }
    }
  }
  for (const file of fileManifest) {
    if (!filesWithOverrides.has(file)) {
      transformedFileManifest.push(file);
    }
  }
  let resourceManifest = [];
  let nextRoutes;
  let functionBundles;
  const resourceHashes = {};
  const prerenderManifest = {};
  try {
    if (fs4.existsSync(functionsDir)) {
      const functions = scanFunctions(functionsDir, functionsDir);
      for (const func of functions) {
        let resourceName = func.resourceName;
        if (resourceName.startsWith("/")) {
          resourceName = resourceName.slice(1);
        }
        if (resourceName.endsWith(".func")) {
          resourceName = resourceName.slice(0, -5);
        }
        if (resourceName && !resourceManifest.includes(resourceName)) {
          resourceManifest.push(resourceName);
        }
        if (nextRoutes === void 0) {
          nextRoutes = readNextRoutesConfig(func.funcDir);
        }
        if (func.hash && resourceName) {
          resourceHashes[resourceName] = func.hash;
        }
        if (func.prerenderConfigPath && resourceName && fs4.existsSync(func.prerenderConfigPath)) {
          try {
            const raw = JSON.parse(
              fs4.readFileSync(func.prerenderConfigPath, "utf8")
            );
            const config = { ...raw };
            if (typeof config.fallback === "string") {
              config.fallback = { type: "FileFsRef", fsPath: config.fallback };
            }
            prerenderManifest[resourceName] = config;
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            console.warn(
              `Warning: Failed to parse prerender config ${func.prerenderConfigPath}: ${msg}`
            );
          }
        }
      }
      const plan = planBundles(
        baseDir,
        functions,
        (info) => info.resourceName.replace(/^\//, "").replace(/\.func$/, "")
      );
      for (const [resourceName, id] of plan.bundleOf) resourceHashes[resourceName] = id;
      if (Object.keys(plan.dirs).length > 0) functionBundles = plan.dirs;
      resourceManifest.sort();
    } else {
      console.warn(`Warning: Functions directory not found: ${functionsDir}`);
    }
  } catch (error) {
    console.error(`Warning: Failed to build resource manifest:`, error.message);
  }
  const resources = {};
  for (const resourceName of resourceManifest) {
    resources[resourceName] = {
      t: 1,
      p: resourceName in prerenderManifest ? 1 : 0,
      f: resourceHashes[resourceName] ?? resourceName
    };
  }
  for (const item of transformedFileManifest) {
    const p = typeof item === "string" ? item : item.path ?? item.match;
    if (p && !resources[p]) {
      resources[p] = { t: 2 };
    }
  }
  const fileOverrides = [];
  for (const item of transformedFileManifest) {
    if (typeof item === "object" && item !== null && "match" in item) {
      const entry = item;
      fileOverrides.push({
        match: entry.match,
        path: entry.path,
        ...entry.contentType && { contentType: entry.contentType }
      });
    }
  }
  const manifest = {
    routes,
    resources,
    version: "1.0.0",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  if (imagesConfig) {
    manifest.images = imagesConfig;
  }
  if (scheduleConfig.schedules !== void 0 && scheduleConfig.schedules !== null) {
    manifest.schedules = scheduleConfig.schedules;
  }
  if (scheduleConfig.crons !== void 0 && scheduleConfig.crons !== null) {
    manifest.crons = scheduleConfig.crons;
  }
  if (readProjectTrailingSlash(projectDir) || nextRoutes?.trailingSlash) {
    manifest.trailingSlash = true;
  }
  if (nextRoutes?.basePath) {
    manifest.basePath = nextRoutes.basePath;
  }
  if (functionBundles) {
    manifest.functionBundles = functionBundles;
  }
  const wildcard = parseWildcardConfig(configPath);
  if (wildcard && wildcard.length > 0) {
    manifest.wildcard = wildcard;
  }
  if (fileOverrides.length > 0) {
    manifest.fileOverrides = fileOverrides;
  }
  if (Object.keys(prerenderManifest).length > 0) {
    manifest.prerenderManifest = prerenderManifest;
  }
  if (hostname) {
    manifest.hostname = hostname;
  }
  const manifestJson = JSON.stringify(manifest, null, 2);
  if (output) {
    const outputPath = path4.resolve(output);
    fs4.writeFileSync(outputPath, manifestJson, "utf8");
    console.log(`Manifest written to ${path4.basename(outputPath)}`);
  } else {
    console.log(manifestJson);
  }
}

// packages/build-tools/src/commands/extract-pool.ts
import { createHash as createHash2 } from "node:crypto";
import { mkdirSync, readFileSync as readFileSync4, writeFileSync as writeFileSync2 } from "node:fs";
import { availableParallelism } from "node:os";
import path6 from "node:path";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import zlib from "node:zlib";

// packages/build-tools/src/commands/tar.ts
import path5 from "node:path";
var cstr = (b, o, n) => {
  const s = b.subarray(o, o + n);
  const z = s.indexOf(0);
  return s.subarray(0, z < 0 ? n : z).toString("utf8");
};
function tarEntries(buf) {
  const out = [];
  let off = 0;
  let longName = null;
  let pax = {};
  while (off + 512 <= buf.length) {
    const h = buf.subarray(off, off + 512);
    if (h.every((b) => b === 0)) break;
    let name = cstr(h, 0, 100);
    const mode = parseInt(cstr(h, 100, 8), 8) || 420;
    const size = parseInt(cstr(h, 124, 12).trim() || "0", 8);
    const type = String.fromCharCode(h[156] || 48);
    const prefix = cstr(h, 345, 155);
    if (prefix && cstr(h, 257, 5) === "ustar") name = `${prefix}/${name}`;
    off += 512;
    const data = buf.subarray(off, off + size);
    off += Math.ceil(size / 512) * 512;
    if (type === "x") {
      for (const line of data.toString("utf8").split("\n")) {
        const m = line.match(/^\d+ ([^=]+)=(.*)$/);
        if (m) pax[m[1]] = m[2];
      }
      continue;
    }
    if (type === "g") continue;
    if (type === "L") {
      longName = cstr(data, 0, data.length);
      continue;
    }
    if (longName) name = longName;
    if (pax.path) name = pax.path;
    longName = null;
    pax = {};
    const rel = name.split("/").slice(1).join("/").replace(/\/+$/, "");
    if (!rel || rel.split("/").includes("..")) continue;
    if (type === "5") out.push({ path: rel, mode, data, dir: true });
    else if (type === "0" || type === "\0" || type === "7") out.push({ path: rel, mode, data, dir: false });
  }
  const npmignores = new Set(out.filter((f) => !f.dir && path5.basename(f.path) === ".npmignore").map((f) => f.path));
  return out.flatMap((f) => {
    if (f.dir || path5.basename(f.path) !== ".gitignore") return [f];
    const ni = f.path.replace(/\.gitignore$/, ".npmignore");
    return npmignores.has(ni) ? [] : [{ ...f, path: ni }];
  });
}

// packages/build-tools/src/commands/extract-pool.ts
var EXTRACT_WORKER = "easel-extract-worker";
function checkIntegrity(key, integrity, data) {
  for (const one of integrity.trim().split(/\s+/)) {
    const [alg, want] = one.split(/-(.*)/s);
    if (!alg || !want) continue;
    if (createHash2(alg).update(data).digest("base64") === want) return;
  }
  throw new Error(`${key}: integrity check failed`);
}
function fileMode(mode, umask, bin) {
  return (mode | 438) & ~umask | 384 | (bin ? 73 : 0);
}
function extractSync(job, umask, made) {
  if (job.integrity) checkIntegrity(job.key, job.integrity, job.tgz);
  const bins = new Set(job.bins);
  let files = 0;
  let bytes = 0;
  for (const f of tarEntries(zlib.gunzipSync(job.tgz))) {
    const out = path6.join(job.dest, f.path);
    if (f.dir) {
      if (!made.has(out)) {
        mkdirSync(out, { recursive: true });
        made.add(out);
      }
      continue;
    }
    const parent = path6.dirname(out);
    if (!made.has(parent)) {
      mkdirSync(parent, { recursive: true });
      made.add(parent);
    }
    writeFileSync2(out, f.data, { mode: fileMode(f.mode, umask, bins.has(path6.normalize(f.path))) });
    files++;
    bytes += f.data.length;
  }
  return { files, bytes };
}
function usableCores(read = readOrNull, affinity = availableParallelism()) {
  let quota = null;
  const v2 = read("/sys/fs/cgroup/cpu.max")?.trim().split(/\s+/);
  if (v2 && v2[0] !== "max" && Number(v2[0]) > 0 && Number(v2[1]) > 0) quota = Number(v2[0]) / Number(v2[1]);
  if (quota === null) {
    const q = Number(read("/sys/fs/cgroup/cpu/cpu.cfs_quota_us")?.trim());
    const p = Number(read("/sys/fs/cgroup/cpu/cpu.cfs_period_us")?.trim());
    if (q > 0 && p > 0) quota = q / p;
  }
  const cores = quota === null ? affinity : Math.min(affinity, Math.ceil(quota));
  return Math.max(1, cores);
}
function readOrNull(file) {
  try {
    return readFileSync4(file, "utf8");
  } catch {
    return null;
  }
}
var ExtractPool = class _ExtractPool {
  slots = [];
  queue = [];
  failed = null;
  constructor() {
  }
  /**
   * `count` workers running `script` (this bundle). Rejects if one can't
   * start (the file is missing, workers unavailable): the caller unpacks on
   * the main thread instead.
   */
  static async start(count, script, umask) {
    const pool = new _ExtractPool();
    const entry = typeof script === "string" && script.startsWith("file:") ? new URL(script) : script;
    const ready = [];
    for (let i = 0; i < count; i++) {
      const worker = new Worker(entry, { workerData: { [EXTRACT_WORKER]: true, umask } });
      const slot = { worker, busy: null, dead: false };
      pool.slots.push(slot);
      ready.push(
        new Promise((resolve5, reject) => {
          const onError = (e) => reject(e);
          const onExit = (code) => reject(new Error(`extract worker exited (${code}) before it was ready`));
          worker.once("error", onError);
          worker.once("exit", onExit);
          worker.once("message", (m) => {
            worker.off("error", onError);
            worker.off("exit", onExit);
            if (m === "ready") resolve5();
            else reject(new Error("extract worker did not start"));
          });
        })
      );
    }
    try {
      await Promise.all(ready);
    } catch (error) {
      await pool.close();
      throw error;
    }
    for (const slot of pool.slots) pool.watch(slot);
    return pool;
  }
  get size() {
    return this.slots.length;
  }
  extract(job) {
    if (this.failed) return Promise.reject(this.failed);
    return new Promise((resolve5, reject) => {
      this.queue.push({ job, pending: { resolve: resolve5, reject } });
      this.pump();
    });
  }
  async close() {
    for (const slot of this.slots) slot.dead = true;
    await Promise.all(this.slots.map((s) => s.worker.terminate().catch(() => 0)));
  }
  watch(slot) {
    slot.worker.on("message", (m) => {
      const p = slot.busy;
      slot.busy = null;
      if (!p) return;
      if (m.ok) p.resolve({ files: m.files, bytes: m.bytes });
      else this.fail(new Error(m.error), p);
      this.pump();
    });
    const died = (error) => {
      if (slot.dead) return;
      slot.dead = true;
      const p = slot.busy;
      slot.busy = null;
      this.fail(error, p);
    };
    slot.worker.on("error", (e) => died(e instanceof Error ? e : new Error(String(e))));
    slot.worker.on("exit", (code) => died(new Error(`extract worker exited (${code})`)));
  }
  fail(error, current) {
    if (!this.failed) this.failed = error;
    current?.reject(error);
    for (const { pending } of this.queue.splice(0)) pending.reject(this.failed);
  }
  pump() {
    if (this.failed) return;
    for (const slot of this.slots) {
      if (slot.busy || slot.dead) continue;
      const next = this.queue.shift();
      if (!next) return;
      slot.busy = next.pending;
      const { tgz, ...rest } = next.job;
      const whole = tgz.buffer instanceof ArrayBuffer && tgz.byteOffset === 0 && tgz.byteLength === tgz.buffer.byteLength;
      const body = whole ? tgz.buffer : new Uint8Array(tgz).buffer;
      slot.worker.postMessage({ ...rest, tgz: body }, [body]);
    }
  }
};
function runExtractWorker() {
  if (isMainThread || !parentPort || !workerData?.[EXTRACT_WORKER]) return false;
  const { umask } = workerData;
  const made = /* @__PURE__ */ new Set();
  const port = parentPort;
  port.on("message", (job) => {
    try {
      const r = extractSync({ ...job, tgz: new Uint8Array(job.tgz) }, umask, made);
      port.postMessage({ ok: true, ...r });
    } catch (error) {
      port.postMessage({ ok: false, error: `${job.key}: ${error instanceof Error ? error.message : String(error)}` });
    }
  });
  port.postMessage("ready");
  return true;
}

// packages/build-tools/src/commands/install-lockfile.ts
import { existsSync as existsSync4, promises as fs5, readFileSync as readFileSync5 } from "node:fs";
import { createRequire } from "node:module";
import { availableParallelism as availableParallelism2 } from "node:os";
import path7 from "node:path";
import { promisify } from "node:util";
import zlib2 from "node:zlib";
var gunzip = promisify(zlib2.gunzip);
var UNSUPPORTED_EXIT = 3;
var Unsupported = class extends Error {
};
var REGISTRY = "https://registry.npmjs.org/";
var DEP_FIELDS = ["dependencies", "devDependencies", "optionalDependencies", "peerDependencies"];
function allows(list, value) {
  if (!list || list.length === 0) return true;
  const positive = list.filter((x) => !x.startsWith("!"));
  if (list.includes(`!${value}`)) return false;
  return positive.length === 0 || positive.includes(value);
}
var detectedLibc;
function currentLibc(platform = process.platform) {
  if (platform !== "linux") return null;
  if (detectedLibc === void 0) detectedLibc = detectLibc();
  return detectedLibc;
}
function detectLibc() {
  const report = process.report?.getReport();
  if (report?.header?.glibcVersionRuntime) return "glibc";
  if (report?.sharedObjects?.some((f) => f.includes("libc.musl-") || f.includes("ld-musl-"))) return "musl";
  return null;
}
function fitsPlatform(e, platform = process.platform, arch = process.arch, libc = currentLibc(platform)) {
  if (!allows(e.os, platform) || !allows(e.cpu, arch)) return false;
  if (!e.libc || e.libc.length === 0) return true;
  return libc === null || allows(e.libc, libc);
}
var nameOf = (key) => key.match(/node_modules\/((?:@[^/]+\/)?[^/]+)$/)[1];
function sourceOf(key, e) {
  const r = e.resolved;
  if (!r) {
    if (!e.version) throw new Unsupported(`${key} has neither resolved nor version`);
    const name = e.name ?? nameOf(key);
    return { kind: "registry", url: `${REGISTRY}${name}/-/${name.split("/").pop()}-${e.version}.tgz` };
  }
  if (r.startsWith("git+") || r.startsWith("git:") || r.startsWith("github:")) return { kind: "git", spec: r };
  if (!e.integrity) throw new Unsupported(`${key} has no integrity`);
  if (r.startsWith(REGISTRY)) return { kind: "registry", url: r };
  if (r.startsWith("https://")) return { kind: "remote", url: r };
  throw new Unsupported(`${key} resolves to ${r.split(":")[0]}:`);
}
function dropAfterExtract(e, manifest, platform = process.platform, arch = process.arch) {
  return Boolean(e.optional) && !fitsPlatform({ os: manifest.os, cpu: manifest.cpu }, platform, arch, null);
}
function planInstall(lock, platform = process.platform, arch = process.arch, libc = currentLibc(platform)) {
  if (lock.lockfileVersion !== 2 && lock.lockfileVersion !== 3) throw new Unsupported(`lockfileVersion ${lock.lockfileVersion}`);
  if (!lock.packages || !lock.packages[""]) throw new Unsupported("lockfile has no packages");
  const entries = Object.entries(lock.packages).filter(([k]) => k.includes("node_modules/"));
  const skipped = entries.filter(([, e]) => e.optional && !e.link && !fitsPlatform(e, platform, arch, libc)).map(([k]) => k);
  const under = (k) => skipped.some((s) => k.startsWith(`${s}/node_modules/`));
  const install = [];
  for (const [k, e] of entries) {
    if (e.link || e.inBundle || under(k) || skipped.includes(k)) continue;
    install.push([k, e, sourceOf(k, e)]);
  }
  const links = entries.filter(([, e]) => e.link);
  for (const [k, e] of links) {
    if (!e.resolved || e.resolved.startsWith("..") || path7.isAbsolute(e.resolved)) throw new Unsupported(`${k} links outside the project`);
  }
  return { install, skipped: [...skipped, ...entries.map(([k]) => k).filter(under)], links };
}
function staleManifest(dir, lock) {
  for (const [k, e] of Object.entries(lock.packages ?? {})) {
    if (k.includes("node_modules/")) continue;
    let pkg;
    try {
      pkg = JSON.parse(readFileSync5(path7.join(dir, k, "package.json"), "utf8"));
    } catch {
      return `${k || "<root>"}/package.json is missing`;
    }
    for (const field of DEP_FIELDS) {
      const a = pkg[field] ?? {};
      const b = e[field] ?? {};
      const ka = Object.keys(a).sort();
      const kb = Object.keys(b).sort();
      if (ka.length !== kb.length || ka.some((n, i) => n !== kb[i] || a[n] !== b[n])) return `${k || "<root>"} ${field} differ from the lockfile`;
    }
  }
  return null;
}
var HARMLESS_NPMRC = /* @__PURE__ */ new Set([
  "legacy-peer-deps",
  "strict-peer-deps",
  "prefer-dedupe",
  "audit",
  "fund",
  "update-notifier",
  "loglevel",
  "progress",
  "engine-strict",
  "save",
  "save-exact",
  "save-prefix",
  "package-lock",
  "prefer-offline",
  "prefer-online",
  "fetch-retries",
  "fetch-timeout",
  "fetch-retry-mintimeout",
  "fetch-retry-maxtimeout",
  "maxsockets",
  "color",
  "unicode"
]);
function npmrcSettingThatMatters(dir) {
  let text;
  try {
    text = readFileSync5(path7.join(dir, ".npmrc"), "utf8");
  } catch {
    return null;
  }
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#") || line.startsWith(";")) continue;
    const key = line.split("=")[0].trim().toLowerCase();
    if (!HARMLESS_NPMRC.has(key)) return key;
  }
  return null;
}
function npmrcFlag(dir, key) {
  let text = "";
  try {
    text = readFileSync5(path7.join(dir, ".npmrc"), "utf8");
  } catch {
    return false;
  }
  let on = false;
  for (const raw of text.split(/\r?\n/)) {
    const [k, v] = raw.trim().split("=").map((s) => s?.trim());
    if (k?.toLowerCase() === key) on = v === "true";
  }
  return on;
}
function npmModules() {
  const candidates = [
    path7.join(path7.dirname(process.execPath), "..", "lib", "node_modules", "npm"),
    path7.join(path7.dirname(process.execPath), "node_modules", "npm")
  ];
  for (const dir of candidates) {
    if (existsSync4(path7.join(dir, "package.json"))) {
      const version = JSON.parse(readFileSync5(path7.join(dir, "package.json"), "utf8")).version;
      return { require: createRequire(path7.join(dir, "package.json")), npmCli: path7.join(dir, "bin", "npm-cli.js"), version };
    }
  }
  throw new Unsupported("npm not found next to node");
}
function defaultGateway(routes) {
  for (const line of routes.split("\n").slice(1)) {
    const [, dest, gw] = line.trim().split(/\s+/);
    if (dest === "00000000" && gw && gw !== "00000000") {
      const n = Number.parseInt(gw, 16);
      return [n & 255, n >> 8 & 255, n >> 16 & 255, n >>> 24 & 255].join(".");
    }
  }
  return null;
}
var MIRROR_PING_TIMEOUT_MS = 100;
async function findMirror(port) {
  let gw = null;
  try {
    gw = defaultGateway(readFileSync5("/proc/net/route", "utf8"));
  } catch {
    return null;
  }
  if (!gw) return null;
  const base = `http://${gw}:${port}`;
  try {
    const res = await fetch(`${base}/-/ping`, { signal: AbortSignal.timeout(MIRROR_PING_TIMEOUT_MS) });
    return res.ok ? `${base}/` : null;
  } catch {
    return null;
  }
}
function onMirror(url, mirror) {
  return mirror && url.startsWith(REGISTRY) ? mirror + url.slice(REGISTRY.length) : null;
}
var MirrorRoute = class {
  constructor(base, log = () => {
  }) {
    this.base = base;
    this.log = log;
  }
  base;
  log;
  slow = 0;
  /** No connection, or it dropped: the mirror is down. */
  down() {
    this.trip();
  }
  /** It didn't answer in time: one strike. */
  timedOut() {
    if (++this.slow >= MIRROR_SLOW_LIMIT) this.trip();
  }
  trip() {
    if (this.base === null) return;
    this.base = null;
    this.log("Package mirror failing; fetching the rest from the registry");
  }
};
var MIRROR_HEADERS_TIMEOUT_MS = 5e3;
var MIRROR_BODY_TIMEOUT_MS = 3e4;
var MIRROR_SLOW_LIMIT = 3;
async function fromMirror(url, integrity, mirror) {
  const abort = new AbortController();
  let timedOut = false;
  let timer = setTimeout(() => {
    timedOut = true;
    abort.abort();
  }, MIRROR_HEADERS_TIMEOUT_MS);
  try {
    const res = await fetch(url, {
      headers: { "user-agent": "npm (easel-build install-lockfile)", ...integrity ? { "x-easel-integrity": integrity } : {} },
      signal: abort.signal
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    timer = setTimeout(() => {
      timedOut = true;
      abort.abort();
    }, MIRROR_BODY_TIMEOUT_MS);
    return Buffer.from(await res.arrayBuffer());
  } catch {
    if (timedOut) mirror.timedOut();
    else mirror.down();
    return null;
  } finally {
    clearTimeout(timer);
  }
}
async function fetchTarball(url, integrity, mirror = null) {
  const viaMirror = onMirror(url, mirror?.base ?? null);
  if (viaMirror && mirror) {
    const tgz = await fromMirror(viaMirror, integrity, mirror);
    if (tgz) return tgz;
  }
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "user-agent": "npm (easel-build install-lockfile)" } });
      if (!res.ok) throw new Error(`${res.status} ${url}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (error) {
      if (attempt >= 3) throw error;
      await new Promise((r) => setTimeout(r, 250 * 2 ** attempt));
    }
  }
}
async function installLockfile({ dir, update: mayUpdate = false, mirrorPort, concurrency = 48, log = console.log, workerScript = import.meta.url, cores = usableCores() }) {
  const t0 = Date.now();
  const root = path7.resolve(dir);
  let lock;
  try {
    lock = JSON.parse(await fs5.readFile(path7.join(root, "package-lock.json"), "utf8"));
  } catch {
    throw new Unsupported("no readable package-lock.json");
  }
  let previous = null;
  if (existsSync4(path7.join(root, "node_modules"))) {
    if (!mayUpdate) throw new Unsupported("node_modules already exists");
    try {
      const hidden = JSON.parse(await fs5.readFile(path7.join(root, "node_modules", ".package-lock.json"), "utf8"));
      if (!hidden.packages || hidden.lockfileVersion !== 2 && hidden.lockfileVersion !== 3) throw new Error();
      previous = hidden.packages;
    } catch {
      throw new Unsupported("node_modules exists without npm's node_modules/.package-lock.json");
    }
    const stale2 = await recordDisagrees(root, previous);
    if (stale2) throw new Unsupported(`node_modules/.package-lock.json is out of date (${stale2})`);
  }
  for (const other of ["pnpm-lock.yaml", "yarn.lock", "bun.lock", "bun.lockb", "npm-shrinkwrap.json"]) {
    if (existsSync4(path7.join(root, other))) throw new Unsupported(`${other} present too`);
  }
  try {
    const pm = JSON.parse(readFileSync5(path7.join(root, "package.json"), "utf8")).packageManager;
    if (typeof pm === "string" && !pm.startsWith("npm@")) throw new Unsupported(`packageManager is ${pm}`);
  } catch (error) {
    if (error instanceof Unsupported) throw error;
    throw new Unsupported("no readable package.json");
  }
  const npmrc = npmrcSettingThatMatters(root);
  if (npmrc) throw new Unsupported(`.npmrc sets ${npmrc}`);
  const stale = staleManifest(root, lock);
  if (stale) throw new Unsupported(stale);
  const plan = planInstall(lock);
  const npm = npmModules();
  const runScript = npm.require("@npmcli/run-script");
  const needsPacote = plan.install.some(([, , s]) => s.kind === "git");
  const pacote = needsPacote ? npm.require("pacote") : null;
  const Arborist = npm.require("@npmcli/arborist");
  let tChecked = 0;
  const npmWouldRefuse = new Arborist({
    path: root,
    registry: REGISTRY,
    cache: "/tmp/easel-install-lockfile-cache",
    legacyPeerDeps: npmrcFlag(root, "legacy-peer-deps"),
    strictPeerDeps: npmrcFlag(root, "strict-peer-deps"),
    audit: false
  }).buildIdealTree().then(
    () => {
      tChecked = Date.now();
      return null;
    },
    (error) => `npm would refuse this tree: ${error instanceof Error ? error.message.split("\n")[0] : String(error)}`
  );
  const update = previous ? planUpdate(previous, plan, (k) => installedVersion(root, k) === previous[k]?.version) : null;
  const mirror = new MirrorRoute(mirrorPort ? await findMirror(mirrorPort) : null, log);
  if (mirrorPort) log(mirror.base ? `Fetching packages through the host's package mirror` : `Package mirror not answering; fetching from the registry`);
  if (update) {
    for (const k of update.remove) {
      await fs5.rm(path7.join(root, k), { recursive: true, force: true });
      if (/\/@[^/]+\/[^/]+$/.test(k)) await fs5.rmdir(path7.dirname(path7.join(root, k))).catch(() => {
      });
    }
    await removeBinsInto(root, update.remove);
  }
  const fetchList = update ? plan.install.filter(([k]) => !update.keep.has(k)) : plan.install;
  const umask = process.umask();
  const made = /* @__PURE__ */ new Set();
  const mkdir = async (d) => {
    if (made.has(d)) return;
    await fs5.mkdir(d, { recursive: true });
    made.add(d);
  };
  let files = 0;
  let bytes = 0;
  const binsOf = (e) => {
    const b = e.bin;
    if (!b) return [];
    return (typeof b === "string" ? [b] : Object.values(b)).map((t) => path7.normalize(t));
  };
  let pool = null;
  if (cores > 1 && workerScript !== null && fetchList.length > 0) {
    try {
      pool = await ExtractPool.start(cores, workerScript, umask);
      log(`${PLATFORM_LINE_PREFIX}Unpacking on ${cores} worker threads`);
    } catch (error) {
      log(`${PLATFORM_LINE_PREFIX}Unpacking on the main thread: extract workers didn't start (${error instanceof Error ? error.message : String(error)})`);
    }
  }
  const extract = async (key, e, tgz) => {
    const dest = path7.join(root, key);
    if (pool) {
      const r = await pool.extract({ key, dest, integrity: e.integrity, bins: binsOf(e), tgz });
      files += r.files;
      bytes += r.bytes;
      return;
    }
    if (e.integrity) checkIntegrity(key, e.integrity, tgz);
    const bins = new Set(binsOf(e));
    for (const f of tarEntries(await gunzip(tgz))) {
      const out = path7.join(dest, f.path);
      if (f.dir) {
        await mkdir(out);
        continue;
      }
      await mkdir(path7.dirname(out));
      await fs5.writeFile(out, f.data, { mode: fileMode(f.mode, umask, bins.has(path7.normalize(f.path))) });
      files++;
      bytes += f.data.length;
    }
  };
  let next = 0;
  const failures = [];
  const worker = async () => {
    while (next < fetchList.length && failures.length === 0) {
      const [key, e, source] = fetchList[next++];
      try {
        if (source.kind === "git") {
          await pacote.extract(source.spec, path7.join(root, key), { Arborist, cache: "/tmp/easel-install-lockfile-cache", integrity: e.integrity });
          continue;
        }
        await extract(key, e, await fetchTarball(source.url, e.integrity, mirror));
      } catch (error) {
        failures.push(`${key}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  };
  try {
    await Promise.all(Array.from({ length: concurrency }, worker));
  } finally {
    await pool?.close();
  }
  if (failures.length) throw new Error(`fetching packages failed: ${failures[0]}`);
  const tFetched = Date.now();
  const refused = await npmWouldRefuse;
  if (refused) throw new Error(refused);
  const installed = new Set(plan.install.map(([k]) => k));
  const dropped = new Set(plan.skipped);
  const manifest = async (k) => {
    try {
      return JSON.parse(await fs5.readFile(path7.join(root, k, "package.json"), "utf8"));
    } catch {
      return {};
    }
  };
  for (const [k, e] of fetchList) {
    if (dropAfterExtract(e, await manifest(k))) {
      dropped.add(k);
    }
  }
  await prune(root, lock, installed, dropped);
  for (const [k, e] of plan.links) {
    if (update?.keepLinks.has(k)) continue;
    const p = path7.join(root, k);
    await mkdir(path7.dirname(p));
    await fs5.symlink(path7.relative(path7.dirname(p), path7.join(root, e.resolved)), p);
  }
  await linkBins(root, lock, installed, dropped);
  const env = {
    npm_config_user_agent: `npm/${npm.version} node/${process.version} ${process.platform} ${process.arch} workspaces/false`,
    npm_execpath: npm.npmCli,
    npm_node_execpath: process.execPath,
    npm_config_global: "false",
    npm_config_local_prefix: root,
    INIT_CWD: root
  };
  const depth = (k) => k.split("node_modules/").length;
  const withScripts = [];
  for (const [k, e] of fetchList) {
    if (!e.hasInstallScript || !installed.has(k)) continue;
    const pkg = await manifest(k);
    const scripts = { ...pkg.scripts };
    if (!scripts.install && !scripts.preinstall && existsSync4(path7.join(root, k, "binding.gyp"))) scripts.install = "node-gyp rebuild";
    withScripts.push([k, e, { ...pkg, scripts }]);
  }
  withScripts.sort((a, b) => depth(b[0]) - depth(a[0]));
  const parallel = availableParallelism2();
  let ran = 0;
  for (const event of ["preinstall", "install", "postinstall"]) {
    const queue = withScripts.filter(([k, , pkg]) => installed.has(k) && typeof pkg.scripts[event] === "string");
    let j = 0;
    await Promise.all(
      Array.from({ length: parallel }, async () => {
        while (j < queue.length) {
          const [k, e, pkg] = queue[j++];
          try {
            await runScript({ event, path: path7.join(root, k), pkg, stdio: "pipe", scriptShell: "/bin/sh", env });
            ran++;
          } catch (error) {
            if (!e.optional) throw new Error(`${nameOf(k)} ${event} script failed: ${lastLine(error)}`);
            installed.delete(k);
            dropped.add(k);
            await fs5.rm(path7.join(root, k), { recursive: true, force: true });
            log(`Optional dependency ${nameOf(k)} failed its ${event} script and was removed, as npm does`);
          }
        }
      })
    );
  }
  if (dropped.size > plan.skipped.length) await prune(root, lock, installed, dropped);
  const own = [...Object.keys(lock.packages).filter((k) => k !== "" && !k.includes("node_modules/")), ""];
  for (const k of own) {
    const pkg = await manifest(k);
    for (const event of ["preinstall", "install", "postinstall", "prepublish", "preprepare", "prepare", "postprepare"]) {
      if (typeof pkg.scripts?.[event] !== "string") continue;
      try {
        await runScript({ event, path: path7.join(root, k), pkg, stdio: "inherit", scriptShell: "/bin/sh", env });
        ran++;
      } catch (error) {
        throw new Error(`${k || "root"} ${event} script failed: ${lastLine(error)}`);
      }
    }
  }
  await removeDanglingBins(root, lock);
  await writeHiddenLockfile(root, lock, installed, dropped);
  const secs = (ms) => (ms / 1e3).toFixed(1);
  if (update) {
    log(
      `Updated node_modules from package-lock.json in ${secs(Date.now() - t0)}s: ${fetchList.length} packages added or changed, ${update.remove.length} removed, ${update.keep.size} kept (fetched and unpacked ${files} files, ${(bytes / 1e6).toFixed(0)} MB, in ${secs(tFetched - t0)}s; npm's tree check took ${secs(tChecked - t0)}s; ran ${ran} install scripts)`
    );
    if (fetchList.length > 0) log(`${PLATFORM_LINE_PREFIX}Re-installed: ${describeReinstalls(fetchList.map(([k]) => k), update.reasons)}`);
    return;
  }
  log(
    `Installed ${installed.size} packages from package-lock.json in ${secs(Date.now() - t0)}s (fetched and unpacked ${files} files, ${(bytes / 1e6).toFixed(0)} MB, in ${secs(tFetched - t0)}s; npm's tree check took ${secs(tChecked - t0)}s; ran ${ran} install scripts)`
  );
}
var PLATFORM_LINE_PREFIX = "[easel-platform] ";
var REINSTALL_REASONS_LOGGED = 12;
function describeReinstalls(keys, reasons, cap = REINSTALL_REASONS_LOGGED) {
  const named = keys.slice(0, cap).map((k) => `${k.replace(/^node_modules\//, "")} (${reasons.get(k) ?? "?"})`);
  return named.join(", ") + (keys.length > cap ? `, \u2026 (+${keys.length - cap} more)` : "");
}
function planUpdate(previous, plan, present) {
  const keep = /* @__PURE__ */ new Set();
  const reasons = /* @__PURE__ */ new Map();
  for (const [k, e] of plan.install) {
    const o = previous[k];
    const why = !o ? "new" : o.link ? "was a link" : o.version !== e.version ? `${o.version} \u2192 ${e.version}` : o.resolved !== e.resolved ? "resolved differs" : o.integrity !== e.integrity ? "integrity differs" : !present(k) ? "package.json missing or another version" : null;
    if (why) reasons.set(k, why);
    else keep.add(k);
  }
  const keepLinks = /* @__PURE__ */ new Set();
  for (const [k, e] of plan.links) {
    const o = previous[k];
    if (o?.link && o.resolved === e.resolved) keepLinks.add(k);
  }
  const removed = /* @__PURE__ */ new Set();
  for (const k of Object.keys(previous)) {
    if (k.includes("node_modules/") && !keep.has(k) && !keepLinks.has(k)) removed.add(k);
  }
  for (const [k] of plan.install) if (!keep.has(k)) removed.add(k);
  const under = (k) => {
    for (let i = k.lastIndexOf("/node_modules/"); i > 0; i = k.lastIndexOf("/node_modules/", i - 1)) {
      if (removed.has(k.slice(0, i))) return true;
    }
    return false;
  };
  for (const k of [...keep]) {
    if (under(k)) {
      keep.delete(k);
      removed.add(k);
      const parent = k.slice(0, k.lastIndexOf("/node_modules/"));
      reasons.set(k, `under ${parent.replace(/^node_modules\//, "")}`);
    }
  }
  for (const k of [...keepLinks]) {
    if (under(k)) {
      keepLinks.delete(k);
      removed.add(k);
    }
  }
  const remove = [...removed].filter((k) => !under(k)).sort((a, b) => a.length - b.length);
  return { keep, keepLinks, remove, reasons };
}
function installedVersion(root, key) {
  try {
    return JSON.parse(readFileSync5(path7.join(root, key, "package.json"), "utf8")).version ?? null;
  } catch {
    return null;
  }
}
async function recordDisagrees(root, packages) {
  const lockTime = (await fs5.stat(path7.join(root, "node_modules", ".package-lock.json"))).mtimeMs + 10;
  const seen = /* @__PURE__ */ new Set();
  const rel = (p) => path7.relative(root, p).split(path7.sep).join("/");
  const walk = async (dir) => {
    const base = path7.basename(dir);
    const isNM = dir !== root && base === "node_modules";
    const isScope = dir !== root && base.startsWith("@");
    const r = rel(dir);
    seen.add(r);
    let entries;
    if (dir === root) {
      entries = [{ name: "node_modules", dir: true, link: false }];
    } else {
      const st = await fs5.stat(dir);
      if (r.includes("node_modules") && st.mtimeMs > lockTime) return `updated: ${r}`;
      if (!isScope && !isNM && !packages[r]) return `missing from it: ${r}`;
      const parent = isNM || isScope ? dir : path7.join(dir, "node_modules");
      entries = (await fs5.readdir(parent, { withFileTypes: true }).catch(() => [])).map((d) => ({ name: d.name, dir: d.isDirectory(), link: d.isSymbolicLink() }));
      entries = entries.map((e) => ({ ...e, name: path7.join(parent, e.name) }));
    }
    for (const e of entries) {
      const child = dir === root ? path7.join(root, e.name) : e.name;
      if (e.dir && !path7.basename(child).startsWith(".")) {
        const why2 = await walk(child);
        if (why2) return why2;
      } else if (e.link) {
        const target = path7.resolve(path7.dirname(child), await fs5.readlink(child));
        seen.add(rel(child));
        const st = await fs5.stat(target).catch(() => null);
        if (st?.isDirectory() && !seen.has(rel(target))) {
          const why2 = await walk(target);
          if (why2) return why2;
        }
      }
    }
    return null;
  };
  const why = await walk(root);
  if (why) return why;
  for (const k of Object.keys(packages)) if (!seen.has(k)) return `missing from node_modules: ${k}`;
  return null;
}
async function removeBinsInto(root, removed) {
  const gone = removed.map((k) => path7.join(root, k) + path7.sep);
  const binDirs = /* @__PURE__ */ new Set();
  for (const k of removed) {
    let d = k;
    for (; ; ) {
      const i = d.lastIndexOf("node_modules/");
      if (i < 0) break;
      binDirs.add(d.slice(0, i) + "node_modules/.bin");
      d = d.slice(0, Math.max(0, i - 1));
    }
  }
  for (const d of binDirs) {
    let names;
    try {
      names = await fs5.readdir(path7.join(root, d));
    } catch {
      continue;
    }
    for (const n of names) {
      const link = path7.join(root, d, n);
      const target = await fs5.readlink(link).then((t) => path7.resolve(path7.dirname(link), t), () => null);
      if (target && gone.some((g) => target.startsWith(g))) await fs5.rm(link, { force: true });
    }
  }
}
async function writeHiddenLockfile(root, lock, installed, dropped) {
  const packages = {};
  for (const [k, e] of Object.entries(lock.packages)) {
    if (k === "" || dropped.has(k)) continue;
    if (k.includes("node_modules/") && !e.link && !installed.has(k)) continue;
    packages[k] = e;
  }
  const rootEntry = lock.packages[""];
  const hidden = { name: rootEntry.name ?? lock.name, version: rootEntry.version, lockfileVersion: 3, requires: true, packages };
  await fs5.writeFile(path7.join(root, "node_modules", ".package-lock.json"), `${JSON.stringify(hidden, null, 2)}
`);
}
function lastLine(error) {
  const e = error;
  return String(e.stderr || e.message || error).split("\n").filter(Boolean).slice(-1)[0]?.slice(0, 200) ?? "";
}
function resolveIn(lock, from, name) {
  let d = from;
  for (; ; ) {
    const c = `${d ? `${d}/` : ""}node_modules/${name}`;
    if (lock.packages[c]) return c;
    if (!d) return null;
    const i = d.lastIndexOf("/node_modules/");
    d = i >= 0 ? d.slice(0, i) : "";
  }
}
async function prune(root, lock, installed, dropped) {
  const own = Object.keys(lock.packages).filter((k) => !k.includes("node_modules/"));
  const seen = /* @__PURE__ */ new Set();
  const stack = own.map((k) => [k, true]);
  while (stack.length) {
    const [k, isOwn] = stack.pop();
    if (seen.has(k) || dropped.has(k)) continue;
    seen.add(k);
    const e = lock.packages[k];
    if (!e) continue;
    if (e.link) {
      stack.push([e.resolved, true]);
      continue;
    }
    const names = Object.keys({ ...e.dependencies, ...e.optionalDependencies, ...e.peerDependencies, ...isOwn ? e.devDependencies : {} });
    for (const n of names) {
      const c = resolveIn(lock, k, n);
      if (c) stack.push([c, false]);
    }
  }
  for (const k of [...installed]) {
    if (seen.has(k)) continue;
    installed.delete(k);
    dropped.add(k);
    await fs5.rm(path7.join(root, k), { recursive: true, force: true });
    if (/\/@[^/]+\/[^/]+$/.test(k)) await fs5.rmdir(path7.dirname(path7.join(root, k))).catch(() => {
    });
  }
}
async function linkBins(root, lock, installed, dropped) {
  for (const [k, e] of Object.entries(lock.packages)) {
    if (dropped.has(k) || !k.includes("node_modules/")) continue;
    if (!e.link && !installed.has(k)) continue;
    const bin = e.link ? lock.packages[e.resolved]?.bin : e.bin;
    if (!bin) continue;
    const m = k.match(/^(.*node_modules)\/((?:@[^/]+\/)?[^/]+)$/);
    if (!m) continue;
    const binDir = path7.join(root, m[1], ".bin");
    await fs5.mkdir(binDir, { recursive: true });
    const map = typeof bin === "string" ? { [m[2].split("/").pop()]: bin } : bin;
    for (const [name, target] of Object.entries(map)) {
      const abs = path7.join(root, m[1], m[2], target);
      await fs5.symlink(path7.relative(binDir, abs), path7.join(binDir, path7.basename(name))).catch(() => {
      });
      await fs5.chmod(abs, 511 & ~process.umask()).catch(() => {
      });
    }
  }
}
async function removeDanglingBins(root, lock) {
  const binDirs = new Set(Object.keys(lock.packages).map((k) => k.replace(/node_modules\/(?:@[^/]+\/)?[^/]+$/, "node_modules/.bin")).filter((d) => d.endsWith("node_modules/.bin")));
  for (const d of binDirs) {
    let names;
    try {
      names = await fs5.readdir(path7.join(root, d));
    } catch {
      continue;
    }
    for (const n of names) {
      const link = path7.join(root, d, n);
      if (!existsSync4(link)) await fs5.rm(link, { force: true });
    }
  }
}

// packages/build-tools/src/commands/node-bin.ts
var import_semver = __toESM(require_semver2(), 1);
import { existsSync as existsSync5, readFileSync as readFileSync6, statSync as statSync2 } from "node:fs";
import path8 from "node:path";
var KNOWN_MAJORS = [24, 22, 20, 18];
function installedNodeMajors(root = "/") {
  return KNOWN_MAJORS.filter((major) => {
    try {
      return statSync2(path8.join(root, `node${major}`)).isDirectory();
    } catch {
      return false;
    }
  });
}
function nearestPackageJson(dir) {
  for (let current = path8.resolve(dir); ; current = path8.dirname(current)) {
    const file = path8.join(current, "package.json");
    if (existsSync5(file)) return file;
    if (path8.dirname(current) === current) return void 0;
  }
}
function enginesNode(appDir) {
  const file = nearestPackageJson(appDir);
  if (!file) return void 0;
  try {
    const engines = JSON.parse(readFileSync6(file, "utf8")).engines;
    return typeof engines?.node === "string" && engines.node ? engines.node : void 0;
  } catch {
    return void 0;
  }
}
function resolveNodeMajor(options) {
  const { appDir, fallback, installed } = options;
  if (installed.length === 0) throw new Error("No Node.js versions installed (/node<major>)");
  const pick = (range) => range && (0, import_semver.validRange)(range) ? installed.find((major) => (0, import_semver.intersects)(`${major}.x`, range)) : void 0;
  return pick(enginesNode(appDir)) ?? pick(fallback) ?? installed[0];
}
function nodeVersionsLine(nodeDir) {
  try {
    const header = readFileSync6(path8.join(nodeDir, "include", "node", "node_version.h"), "utf8");
    const part = (name) => header.match(new RegExp(`#define NODE_${name}_VERSION (\\d+)`))?.[1];
    const [major, minor, patch] = [part("MAJOR"), part("MINOR"), part("PATCH")];
    if (!major || !minor || !patch) return null;
    const npm = JSON.parse(readFileSync6(path8.join(nodeDir, "lib", "node_modules", "npm", "package.json"), "utf8")).version;
    return typeof npm === "string" && npm ? `Using Node.js v${major}.${minor}.${patch} and npm ${npm}` : `Using Node.js v${major}.${minor}.${patch}`;
  } catch {
    return null;
  }
}
function writeNodeBin(options) {
  const major = resolveNodeMajor({ ...options, installed: installedNodeMajors(options.root) });
  const nodeDir = path8.join(options.root ?? "/", `node${major}`);
  const versions = nodeVersionsLine(nodeDir);
  process.stdout.write(`${path8.join(nodeDir, "bin")}
${versions ? `${versions}
` : ""}`);
}

// packages/build-tools/src/commands/package-functions.ts
import * as fs8 from "fs";
import * as os3 from "os";
import * as path11 from "path";
import { fileURLToPath } from "url";
import { execFile as execFile2, spawn } from "child_process";
import { promisify as promisify3 } from "util";

// packages/build-tools/src/commands/sharp-natives.ts
import * as fs6 from "fs";
import * as os2 from "os";
import * as path9 from "path";
import { execFile } from "child_process";
import { promisify as promisify2 } from "util";
var execFileAsync = promisify2(execFile);
function resolveLambdaCpuArch(env = process.env) {
  const raw = (env.EASEL_LAMBDA_ARCHITECTURE ?? "x86_64").trim().toLowerCase();
  if (raw === "arm64" || raw === "aarch64") return "arm64";
  return "x64";
}
function sharpPlatformPackages(cpu) {
  return {
    binding: `@img/sharp-linux-${cpu}`,
    libvips: `@img/sharp-libvips-linux-${cpu}`
  };
}
function keepNames(keep) {
  return new Set([keep.binding, keep.libvips].map((p) => p.replace(/^@img\//, "")));
}
function isSharpPlatformPackage(name) {
  return name.startsWith("sharp-");
}
var IMG_PACKAGE_IN_PATH = /(?:^|\/)node_modules\/@img\/([^/]+)(?=\/|$)/g;
function isUnwantedSharpPath(inFunction, keep) {
  const names = keepNames(keep);
  for (const [, name] of inFunction.matchAll(IMG_PACKAGE_IN_PATH)) {
    if (isSharpPlatformPackage(name) && !names.has(name)) return true;
  }
  return false;
}
function withoutUnwantedSharpEntries(filePathMap, fileHashes, keep) {
  const kept = {};
  const dropped = [];
  for (const [inFunction, source] of Object.entries(filePathMap)) {
    if (isUnwantedSharpPath(inFunction, keep)) dropped.push(inFunction);
    else kept[inFunction] = source;
  }
  if (!fileHashes) return { filePathMap: kept, fileHashes, dropped };
  const hashes = {};
  for (const [inFunction, hash] of Object.entries(fileHashes)) {
    if (!isUnwantedSharpPath(inFunction, keep)) hashes[inFunction] = hash;
  }
  return { filePathMap: kept, fileHashes: hashes, dropped };
}
function stripUnwantedSharpPackages(root, keep) {
  const names = keepNames(keep);
  const removed = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = fs6.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    const isImgScope = path9.basename(dir) === "@img" && path9.basename(path9.dirname(dir)) === "node_modules";
    for (const entry of entries) {
      const full = path9.join(dir, entry.name);
      if (isImgScope && isSharpPlatformPackage(entry.name) && !names.has(entry.name)) {
        fs6.rmSync(full, { recursive: true, force: true });
        removed.push(path9.relative(root, full).split(path9.sep).join("/"));
        continue;
      }
      if (entry.isDirectory()) walk(full);
    }
  };
  walk(root);
  return removed;
}
function findSharpSites(root) {
  const sites = [];
  const walk = (dir) => {
    let entries;
    try {
      entries = fs6.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      const full = path9.join(dir, entry.name);
      if (entry.name === "sharp" && path9.basename(dir) === "node_modules") {
        try {
          const pkg = JSON.parse(fs6.readFileSync(path9.join(full, "package.json"), "utf8"));
          if (pkg.version) {
            sites.push({
              root,
              nodeModules: path9.relative(root, dir).split(path9.sep).join("/"),
              version: pkg.version,
              optionalDependencies: pkg.optionalDependencies ?? {}
            });
          }
        } catch {
        }
      }
      walk(full);
    }
  };
  walk(root);
  return sites;
}
async function resolveSharpNativeCache(cpu, version, cacheRoot, caches) {
  const key = `${cpu}@${version}`;
  let pending = caches.get(key);
  if (!pending) {
    pending = (async () => {
      const dir = path9.join(cacheRoot, `sharp-${cpu}-${version}`);
      const imgDir = path9.join(dir, "node_modules", "@img");
      const { binding, libvips } = sharpPlatformPackages(cpu);
      const bindingDir = path9.join(imgDir, binding.replace(/^@img\//, ""));
      const libvipsDir = path9.join(imgDir, libvips.replace(/^@img\//, ""));
      if (fs6.existsSync(bindingDir) && fs6.existsSync(libvipsDir)) {
        return { cpu, version, imgDir };
      }
      fs6.mkdirSync(dir, { recursive: true });
      fs6.writeFileSync(
        path9.join(dir, "package.json"),
        JSON.stringify({ name: "sharp-native-cache", private: true }, null, 2)
      );
      await execFileAsync(
        "npm",
        [
          "install",
          "--omit=dev",
          "--no-save",
          "--no-package-lock",
          `--os=linux`,
          `--cpu=${cpu}`,
          "--libc=glibc",
          `sharp@${version}`
        ],
        { cwd: dir, env: { ...process.env, npm_config_ignore_scripts: "false" } }
      );
      if (!fs6.existsSync(bindingDir) || !fs6.existsSync(libvipsDir)) {
        throw new Error(
          `npm install sharp@${version} for linux-${cpu} did not produce ${binding} / ${libvips}`
        );
      }
      return { cpu, version, imgDir };
    })();
    caches.set(key, pending);
  }
  return pending;
}
function copyDirSync(src, dest) {
  fs6.mkdirSync(dest, { recursive: true });
  for (const entry of fs6.readdirSync(src, { withFileTypes: true })) {
    const from = path9.join(src, entry.name);
    const to = path9.join(dest, entry.name);
    if (entry.isSymbolicLink()) {
      try {
        fs6.symlinkSync(fs6.readlinkSync(from), to);
      } catch {
      }
      continue;
    }
    if (entry.isDirectory()) {
      copyDirSync(from, to);
    } else {
      fs6.copyFileSync(from, to);
    }
  }
}
function installedVersion2(pkgDir) {
  try {
    return JSON.parse(fs6.readFileSync(path9.join(pkgDir, "package.json"), "utf8")).version;
  } catch {
    return void 0;
  }
}
async function ensureLambdaSharpNatives(roots, dest, opts) {
  const keep = sharpPlatformPackages(opts.cpu);
  const pair = [keep.binding, keep.libvips];
  const removed = roots.flatMap((root) => stripUnwantedSharpPackages(root, keep));
  const sites = /* @__PURE__ */ new Map();
  for (const root of roots) {
    for (const site of findSharpSites(root)) sites.set(site.nodeModules, site);
  }
  const added = [];
  for (const site of sites.values()) {
    if (!pair.every((pkg) => site.optionalDependencies[pkg] !== void 0)) continue;
    const winning = (pkg) => [...roots].reverse().map((root) => path9.join(root, site.nodeModules, pkg)).find(exists);
    const ok = pair.every((pkg) => {
      const dir = winning(pkg);
      return dir !== void 0 && installedVersion2(dir) === site.optionalDependencies[pkg];
    });
    if (ok) continue;
    const cache = await resolveSharpNativeCache(opts.cpu, site.version, opts.cacheRoot, opts.caches);
    for (const pkg of pair) {
      for (const root of roots) fs6.rmSync(path9.join(root, site.nodeModules, pkg), { recursive: true, force: true });
      copyDirSync(path9.join(cache.imgDir, pkg.replace(/^@img\//, "")), path9.join(dest, site.nodeModules, pkg));
      added.push(`${site.nodeModules}/${pkg}`);
    }
  }
  return { removed, added };
}
function exists(p) {
  try {
    fs6.lstatSync(p);
    return true;
  } catch {
    return false;
  }
}
function createSharpNativeCacheRoot() {
  return fs6.mkdtempSync(path9.join(os2.tmpdir(), "easel-sharp-natives-"));
}

// packages/build-tools/src/commands/function-size.ts
import * as fs7 from "fs";
import * as path10 from "path";
var FUNCTION_SIZES_FILE = "function-sizes.json";
var LARGEST_COUNT = 10;
function sizeGroup(relPath) {
  const parts = relPath.split("/");
  const nm = parts.indexOf("node_modules");
  if (nm >= 0 && nm < parts.length - 1) {
    const next = parts[nm + 1];
    const end = next.startsWith("@") || next === ".pnpm" ? nm + 3 : nm + 2;
    return parts.slice(0, Math.min(end, parts.length)).join("/");
  }
  return parts.length <= 3 ? relPath : parts.slice(0, 3).join("/");
}
function measureFunctionTrees(roots, files = []) {
  const groups = /* @__PURE__ */ new Map();
  let unzippedBytes = 0;
  const walk = (root, dir) => {
    for (const entry of fs7.readdirSync(dir, { withFileTypes: true })) {
      const full = path10.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(root, full);
        continue;
      }
      const bytes = entry.isSymbolicLink() ? Buffer.byteLength(fs7.readlinkSync(full)) : fs7.lstatSync(full).size;
      unzippedBytes += bytes;
      const group = sizeGroup(path10.relative(root, full).split(path10.sep).join("/"));
      groups.set(group, (groups.get(group) ?? 0) + bytes);
    }
  };
  for (const root of roots) walk(root, root);
  for (const file of files) {
    unzippedBytes += file.bytes;
    const group = sizeGroup(file.path);
    groups.set(group, (groups.get(group) ?? 0) + file.bytes);
  }
  const largest = [...groups].sort((a, b) => b[1] - a[1]).slice(0, LARGEST_COUNT).map(([p, bytes]) => ({ path: p, bytes }));
  return { unzippedBytes, largest };
}

// packages/build-tools/src/commands/package-functions.ts
var execFileAsync2 = promisify3(execFile2);
var ZIP_FLAGS = ["-1", "-r", "-y", "-q"];
function zipsInPlace(inFunction, inProject, stat2) {
  const rel = inFunction.replace(/^\//, "");
  if (!stat2.isFile() || rel !== inProject || rel.includes("\n")) return false;
  const normal = path11.posix.normalize(rel);
  if (normal !== rel || normal.startsWith("../") || path11.posix.isAbsolute(normal)) return false;
  return !/(^|\/)node_modules\/(sharp|@img)\//.test(rel);
}
async function zipFromProject(zipPath, projectRoot, files) {
  await new Promise((resolve5, reject) => {
    const zip = spawn("zip", [...ZIP_FLAGS, "-nw", zipPath, "-@"], {
      cwd: projectRoot,
      stdio: ["pipe", "ignore", "pipe"]
    });
    let stderr = "";
    zip.stderr.on("data", (d) => stderr += d.toString());
    zip.on("error", reject);
    zip.on(
      "close",
      (code) => code === 0 ? resolve5() : reject(new Error(`zip exited ${code}: ${stderr.trim()}`))
    );
    zip.stdin.end(files.join("\n") + "\n");
  });
}
function readPackageVersion() {
  let dir = path11.dirname(fileURLToPath(import.meta.url));
  for (; ; ) {
    try {
      const pkg = JSON.parse(
        fs8.readFileSync(path11.join(dir, "package.json"), "utf8")
      );
      return pkg.version ?? "unknown";
    } catch {
      const parent = path11.dirname(dir);
      if (parent === dir) return "unknown";
      dir = parent;
    }
  }
}
async function packageFunctions(options) {
  console.log(`easel-build package-functions ${readPackageVersion()}`);
  const { vercelOutputDir, manifestFile } = options;
  const baseDir = resolveVercelOutputDir(vercelOutputDir);
  const functionsDir = path11.join(baseDir, "functions");
  const resolvedManifestFile = manifestFile ? path11.resolve(manifestFile) : path11.join(baseDir, "manifest.json");
  if (!fs8.existsSync(resolvedManifestFile)) {
    throw new Error(`Manifest file not found: ${resolvedManifestFile}`);
  }
  const manifestContent = fs8.readFileSync(resolvedManifestFile, "utf8");
  const manifest = JSON.parse(manifestContent);
  const resources = manifest.resources || {};
  const functionNameToRepresentative = /* @__PURE__ */ new Map();
  for (const [resourceName, entry] of Object.entries(resources)) {
    if (entry.t !== 1 || !entry.f) continue;
    if (functionNameToRepresentative.has(entry.f)) continue;
    const cleanResourceName = resourceName.startsWith("/") ? resourceName.slice(1) : resourceName;
    const bundleDir = manifest.functionBundles?.[entry.f];
    const funcPath = bundleDir ? path11.join(baseDir, bundleDir) : path11.join(functionsDir, `${cleanResourceName}.func`);
    if (fs8.existsSync(funcPath)) {
      functionNameToRepresentative.set(entry.f, {
        functionName: entry.f,
        resourceName,
        funcPath
      });
    }
  }
  const toPackage = Array.from(functionNameToRepresentative.values());
  const functionCount = toPackage.length;
  const resourceCount = Object.entries(resources).filter(
    ([_, e]) => e.t === 1 && e.f
  ).length;
  if (functionCount === 0) {
    console.warn(
      "No function resources found in manifest. Nothing to package."
    );
    return;
  }
  const concurrency = Math.max(1, os3.cpus().length);
  const lambdaCpu = resolveLambdaCpuArch();
  const sharpCacheRoot = createSharpNativeCacheRoot();
  const sharpNativeCaches = /* @__PURE__ */ new Map();
  const bundledEnvSource = process.env.EASEL_ENV_BUNDLE_SOURCE?.trim() || "";
  const fluidPackage = process.env.EASEL_FLUID_PACKAGE === "1" || process.env.EASEL_FLUID_PACKAGE === "true";
  if (bundledEnvSource) {
    if (!fs8.existsSync(bundledEnvSource)) {
      throw new Error(
        `EASEL_ENV_BUNDLE_SOURCE not found: ${bundledEnvSource}`
      );
    }
  } else if (fluidPackage) {
    throw new Error(
      "EASEL_ENV_BUNDLE_SOURCE is required when EASEL_FLUID_PACKAGE is enabled"
    );
  }
  console.log(
    `Packaging ${functionCount} unique function(s) (from ${resourceCount} resource(s)) with concurrency ${concurrency} (Lambda arch: linux-${lambdaCpu})` + (bundledEnvSource ? `; injecting encrypted env from ${bundledEnvSource}` : "")
  );
  const sizes = {};
  try {
    await runPool(toPackage, concurrency, async (item) => {
      sizes[item.functionName] = await packageOneFunction(baseDir, item, {
        lambdaCpu,
        sharpCacheRoot,
        sharpNativeCaches,
        bundledEnvSource: bundledEnvSource || null
      });
    });
  } finally {
    fs8.rmSync(sharpCacheRoot, { recursive: true, force: true });
  }
  fs8.writeFileSync(path11.join(baseDir, FUNCTION_SIZES_FILE), JSON.stringify(sizes));
  console.log(`\u2713 Function packaging completed`);
}
async function runPool(items, concurrency, worker) {
  const errors = [];
  let nextIndex = 0;
  async function runWorker() {
    while (nextIndex < items.length) {
      const index = nextIndex++;
      const item = items[index];
      try {
        await worker(item);
      } catch (err) {
        errors.push(err instanceof Error ? err : new Error(String(err)));
      }
    }
  }
  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => runWorker()
  );
  await Promise.all(workers);
  if (errors.length > 0) {
    throw new Error(
      `Failed to package ${errors.length} function(s):
${errors.map((e) => `  - ${e.message}`).join("\n")}`
    );
  }
}
var EASEL_BUNDLED_ENV_ZIP_PATH = ".easel/.env.encrypted";
async function packageOneFunction(baseDir, item, sharpCtx) {
  const { functionName, resourceName, funcPath } = item;
  const sanitizedName = functionName.replace(/[^a-zA-Z0-9_-]/g, "-");
  const vcConfigPath = path11.join(funcPath, ".vc-config.json");
  let handlerFile = "index.js";
  let vcConfig;
  let filePathMap = {};
  let runtime;
  let deploymentTarget;
  let useWebApi = false;
  if (fs8.existsSync(vcConfigPath)) {
    try {
      const parsed = JSON.parse(fs8.readFileSync(vcConfigPath, "utf8"));
      vcConfig = parsed;
      if (parsed.entrypoint) {
        handlerFile = parsed.entrypoint;
      } else if (parsed.handler) {
        handlerFile = parsed.handler;
      }
      if (typeof parsed.runtime === "string") {
        runtime = parsed.runtime;
      }
      if (typeof parsed.deploymentTarget === "string") {
        deploymentTarget = parsed.deploymentTarget;
      }
      if (parsed.useWebApi === true) {
        useWebApi = true;
      }
      if (parsed.filePathMap && typeof parsed.filePathMap === "object") {
        filePathMap = parsed.filePathMap;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.warn(
        `Warning: Could not read .vc-config.json from ${funcPath}: ${message}`
      );
    }
  }
  const isEdgeRuntime = runtime === "edge" || deploymentTarget === "v8-worker";
  const sharpKeep = sharpPlatformPackages(sharpCtx.lambdaCpu);
  const strippedInFunc = stripUnwantedSharpPackages(funcPath, sharpKeep);
  const sharpMap = withoutUnwantedSharpEntries(
    filePathMap,
    vcConfig?.fileHashes,
    sharpKeep
  );
  if (vcConfig && sharpMap.dropped.length > 0) {
    filePathMap = sharpMap.filePathMap;
    fs8.writeFileSync(
      vcConfigPath,
      JSON.stringify({
        ...vcConfig,
        filePathMap: sharpMap.filePathMap,
        ...sharpMap.fileHashes ? { fileHashes: sharpMap.fileHashes } : {}
      })
    );
  }
  const needsHandler = !isEdgeRuntime;
  const fluidPackage = process.env.EASEL_FLUID_PACKAGE === "1" || process.env.EASEL_FLUID_PACKAGE === "true";
  const injectHandler = needsHandler && !fluidPackage;
  const filePathMapEntries = Object.entries(filePathMap);
  const injectBundledEnv = Boolean(sharpCtx.bundledEnvSource);
  const extrasDir = fs8.mkdtempSync(path11.join(baseDir, `temp-zip-extras-${sanitizedName}-`));
  try {
    if (injectHandler) {
      const handlerWrapperCode = generateHandlerWrapper(handlerFile, {
        runtime,
        deploymentTarget,
        useWebApi
      });
      fs8.writeFileSync(path11.join(extrasDir, "handler.js"), handlerWrapperCode);
    }
    if (sharpCtx.bundledEnvSource) {
      const destEnvPath = path11.join(extrasDir, EASEL_BUNDLED_ENV_ZIP_PATH);
      fs8.mkdirSync(path11.dirname(destEnvPath), { recursive: true });
      fs8.copyFileSync(sharpCtx.bundledEnvSource, destEnvPath);
    }
    const projectRoot = path11.resolve(baseDir, "..", "..");
    const inPlace = [];
    for (const [inFunction, inProject] of filePathMapEntries) {
      const sourcePath = path11.resolve(projectRoot, inProject.replace(/\/$/, ""));
      const destPath = path11.resolve(extrasDir, inFunction.replace(/^\//, "").replace(/\/$/, ""));
      if (!destPath.startsWith(path11.resolve(extrasDir) + path11.sep)) {
        throw new Error(`filePathMap entry ${inFunction} \u2192 ${inProject} leaves the function`);
      }
      let stat2;
      try {
        stat2 = fs8.lstatSync(sourcePath);
      } catch {
        console.warn(
          `Warning: filePathMap source not found: ${sourcePath} (for: ${inFunction})`
        );
        continue;
      }
      if (zipsInPlace(inFunction, inProject, stat2)) {
        inPlace.push({ path: inProject, bytes: stat2.size });
        continue;
      }
      if (stat2.isSymbolicLink()) {
        try {
          const linkTarget = fs8.readlinkSync(sourcePath);
          fs8.mkdirSync(path11.dirname(destPath), { recursive: true });
          fs8.symlinkSync(linkTarget, destPath);
        } catch {
        }
        continue;
      }
      let resolvedSource = sourcePath;
      try {
        resolvedSource = fs8.realpathSync(sourcePath);
      } catch {
      }
      const resolvedStat = fs8.statSync(resolvedSource);
      if (resolvedStat.isFile()) {
        fs8.mkdirSync(path11.dirname(destPath), { recursive: true });
        fs8.copyFileSync(resolvedSource, destPath);
      } else if (resolvedStat.isDirectory()) {
        fs8.mkdirSync(destPath, { recursive: true });
        copyRecursive(resolvedSource, destPath);
      }
    }
    const sharp = await ensureLambdaSharpNatives([funcPath, extrasDir], extrasDir, {
      cpu: sharpCtx.lambdaCpu,
      cacheRoot: sharpCtx.sharpCacheRoot,
      caches: sharpCtx.sharpNativeCaches
    });
    const sharpRemoved = strippedInFunc.length + sharpMap.dropped.length + sharp.removed.length;
    if (sharpRemoved > 0 || sharp.added.length > 0) {
      console.log(
        `  sharp \u2192 linux-${sharpCtx.lambdaCpu} glibc: dropped ${sharpMap.dropped.length} mapped file(s), removed ${strippedInFunc.length + sharp.removed.length} package dir(s)` + (sharp.added.length ? `, added ${sharp.added.join(", ")}` : "")
      );
    }
    const zipPath = path11.join(baseDir, `${sanitizedName}.zip`);
    if (fs8.existsSync(zipPath)) {
      fs8.unlinkSync(zipPath);
    }
    try {
      await execFileAsync2("zip", [...ZIP_FLAGS, zipPath, "."], {
        cwd: funcPath
      });
    } catch (zipError) {
      const message = zipError instanceof Error ? zipError.message : String(zipError);
      throw new Error(`Failed to create zip for ${resourceName}: ${message}`);
    }
    const extrasEntries = fs8.readdirSync(extrasDir);
    if (extrasEntries.length > 0) {
      try {
        await execFileAsync2("zip", [...ZIP_FLAGS, zipPath, "."], {
          cwd: extrasDir
        });
      } catch (zipError) {
        const message = zipError instanceof Error ? zipError.message : String(zipError);
        throw new Error(
          `Failed to add extras to zip for ${resourceName}: ${message}`
        );
      }
    }
    if (inPlace.length > 0) {
      try {
        await zipFromProject(zipPath, projectRoot, inPlace.map((f) => f.path));
      } catch (zipError) {
        const message = zipError instanceof Error ? zipError.message : String(zipError);
        throw new Error(
          `Failed to add project files to zip for ${resourceName}: ${message}`
        );
      }
    }
    if (injectBundledEnv) {
      const { stdout } = await execFileAsync2("unzip", ["-l", zipPath], {
        encoding: "utf8"
      });
      if (!stdout.includes(EASEL_BUNDLED_ENV_ZIP_PATH)) {
        throw new Error(
          `Fail-closed: packaged zip missing ${EASEL_BUNDLED_ENV_ZIP_PATH} for ${resourceName}`
        );
      }
    }
    console.log(`\u2713 Packaged ${resourceName} -> ${sanitizedName}.zip`);
    return { resource: resourceName, ...measureFunctionTrees([funcPath, extrasDir], inPlace) };
  } finally {
    fs8.rmSync(extrasDir, { recursive: true, force: true });
  }
}
function copyRecursive(src, dest) {
  const entries = fs8.readdirSync(src, { withFileTypes: true });
  for (const entry of entries) {
    const srcPath = path11.join(src, entry.name);
    const destPath = path11.join(dest, entry.name);
    if (entry.isSymbolicLink()) {
      try {
        const linkTarget = fs8.readlinkSync(srcPath);
        fs8.symlinkSync(linkTarget, destPath);
      } catch {
        continue;
      }
      continue;
    }
    if (entry.isDirectory()) {
      fs8.mkdirSync(destPath, { recursive: true });
      copyRecursive(srcPath, destPath);
    } else {
      fs8.copyFileSync(srcPath, destPath);
    }
  }
}

// packages/build-tools/src/cli.ts
var USAGE = `Usage: easel-build <command> [options]

Commands:
  detection-input <app-dir>  Write the framework detection input (file paths, entry file contents)
    --output <file>       Output file (default: stdout)

  generate-manifest <vercel-output-dir>  Generate the deployment manifest from Build Output
    --project-dir <dir>   Project root holding vercel.json (default: the directory containing .vercel/output)
    --output <file>       Output file (default: stdout)
    --hostname <host>     Hostname to include in manifest metadata

  install-lockfile <dir>  Install <dir>/package-lock.json exactly as npm would, from the lockfile alone.
                      Exits ${UNSUPPORTED_EXIT}, having written nothing, when the checkout isn't supported
    --update              Update an existing node_modules (a previous npm install) in place instead
    --mirror-port <port>  Fetch registry tarballs through the host's package mirror at the gateway, if it answers

  node-bin <app-dir>  Print the bin directory of the Node.js the build uses (engines.node, else --fallback),
                      then its versions line when it can be read
    --fallback <range>    The project's Node.js Version, e.g. 24.x

  package-functions <vercel-output-dir>  Zip each function, named by its manifest hash
    --manifest-file <file>  Manifest path (default: <vercel-output-dir>/.vercel/output/manifest.json)

  manifest-and-package <vercel-output-dir>  generate-manifest, then package-functions from that
                      manifest, in one process (the build's step after the framework build)
    --project-dir <dir>   As generate-manifest
    --output <file>       Manifest file, read back by the packaging (required)

Options:
  -h, --help  Show this help`;
function parseCommand(args, options) {
  const { positionals, values } = parseArgs({
    args,
    options,
    allowPositionals: true,
    strict: true
  });
  if (positionals.length !== 1) {
    throw new Error(
      positionals.length === 0 ? "Missing directory argument" : `Unexpected arguments: ${positionals.slice(1).join(" ")}`
    );
  }
  return {
    dir: positionals[0],
    values
  };
}
async function main(argv) {
  const [command, ...rest] = argv;
  if (command === "-h" || command === "--help") {
    console.log(USAGE);
    return;
  }
  switch (command) {
    case "detection-input": {
      const { dir, values } = parseCommand(rest, { output: { type: "string" } });
      await writeDetectionInput({ appDir: dir, output: values.output });
      return;
    }
    case "generate-manifest": {
      const { dir, values } = parseCommand(rest, {
        "project-dir": { type: "string" },
        output: { type: "string" },
        hostname: { type: "string" }
      });
      generateManifest({
        vercelOutputDir: dir,
        projectDir: values["project-dir"],
        output: values.output,
        hostname: values.hostname
      });
      return;
    }
    case "install-lockfile": {
      const { dir, values } = parseCommand(rest, { update: { type: "boolean" }, "mirror-port": { type: "string" } });
      const mirrorPort = values["mirror-port"] ? Number(values["mirror-port"]) : void 0;
      try {
        await installLockfile({ dir, update: values.update === true, mirrorPort });
      } catch (error) {
        if (!(error instanceof Unsupported)) throw error;
        console.log(`Fast install not used: ${error.message}`);
        process.exit(UNSUPPORTED_EXIT);
      }
      return;
    }
    case "node-bin": {
      const { dir, values } = parseCommand(rest, { fallback: { type: "string" } });
      writeNodeBin({ appDir: dir, fallback: values.fallback });
      return;
    }
    case "package-functions": {
      const { dir, values } = parseCommand(rest, {
        "manifest-file": { type: "string" }
      });
      await packageFunctions({
        vercelOutputDir: dir,
        manifestFile: values["manifest-file"]
      });
      return;
    }
    case "manifest-and-package": {
      const { dir, values } = parseCommand(rest, {
        "project-dir": { type: "string" },
        output: { type: "string" }
      });
      if (!values.output) throw new Error("manifest-and-package needs --output");
      generateManifest({ vercelOutputDir: dir, projectDir: values["project-dir"], output: values.output });
      await packageFunctions({ vercelOutputDir: dir, manifestFile: values.output });
      return;
    }
    case void 0:
      throw new Error(`Missing command

${USAGE}`);
    default:
      throw new Error(`Unknown command: ${command}

${USAGE}`);
  }
}
if (!runExtractWorker()) {
  main(process.argv.slice(2)).catch((error) => {
    console.error("Error:", error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
