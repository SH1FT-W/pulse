// node_modules/@lit/reactive-element/css-tag.js
var e = globalThis, t = e.ShadowRoot && (e.ShadyCSS === void 0 || e.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, n = Symbol(), r = /* @__PURE__ */ new WeakMap(), i = class {
	constructor(e, t, r) {
		if (this._$cssResult$ = !0, r !== n) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, n = this.t;
		if (t && e === void 0) {
			let t = n !== void 0 && n.length === 1;
			t && (e = r.get(n)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), t && r.set(n, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, a = (e) => new i(typeof e == "string" ? e : e + "", void 0, n), o = (e, ...t) => new i(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, n), s = (n, r) => {
	if (t) n.adoptedStyleSheets = r.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let t of r) {
		let r = document.createElement("style"), i = e.litNonce;
		i !== void 0 && r.setAttribute("nonce", i), r.textContent = t.cssText, n.appendChild(r);
	}
}, c = t ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return a(t);
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: ee, getOwnPropertySymbols: te, getPrototypeOf: ne } = Object, f = globalThis, p = f.trustedTypes, re = p ? p.emptyScript : "", ie = f.reactiveElementPolyfillSupport, m = (e, t) => e, h = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? re : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, g = (e, t) => !l(e, t), _ = {
	attribute: !0,
	type: String,
	converter: h,
	reflect: !1,
	useDefault: !1,
	hasChanged: g
};
Symbol.metadata ??= Symbol("metadata"), f.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var v = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = _) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && u(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = d(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? _;
	}
	static _$Ei() {
		if (this.hasOwnProperty(m("elementProperties"))) return;
		let e = ne(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(m("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(m("properties"))) {
			let e = this.properties, t = [...ee(e), ...te(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(c(e));
		} else e !== void 0 && t.push(c(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return s(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? h : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? h : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? g)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
v.elementStyles = [], v.shadowRootOptions = { mode: "open" }, v[m("elementProperties")] = /* @__PURE__ */ new Map(), v[m("finalized")] = /* @__PURE__ */ new Map(), ie?.({ ReactiveElement: v }), (f.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var y = globalThis, ae = (e) => e, b = y.trustedTypes, x = b ? b.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, S = "$lit$", C = `lit$${Math.random().toFixed(9).slice(2)}$`, w = "?" + C, oe = `<${w}>`, T = document, E = () => T.createComment(""), D = (e) => e === null || typeof e != "object" && typeof e != "function", O = Array.isArray, se = (e) => O(e) || typeof e?.[Symbol.iterator] == "function", k = "[ 	\n\f\r]", A = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, j = /-->/g, ce = />/g, M = RegExp(`>|${k}(?:([^\\s"'>=/]+)(${k}*=${k}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), le = /'/g, N = /"/g, P = /^(?:script|style|textarea|title)$/i, F = ((e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}))(1), I = Symbol.for("lit-noChange"), L = Symbol.for("lit-nothing"), R = /* @__PURE__ */ new WeakMap(), z = T.createTreeWalker(T, 129);
function B(e, t) {
	if (!O(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return x === void 0 ? t : x.createHTML(t);
}
var ue = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = A;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === A ? c[1] === "!--" ? o = j : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = M) : (P.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = M) : o = ce : o === M ? c[0] === ">" ? (o = i ?? A, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? M : c[3] === "\"" ? N : le) : o === N || o === le ? o = M : o === j || o === ce ? o = A : (o = M, i = void 0);
		let d = o === M && e[t + 1].startsWith("/>") ? " " : "";
		a += o === A ? n + oe : l >= 0 ? (r.push(s), n.slice(0, l) + S + n.slice(l) + C + d) : n + C + (l === -2 ? t : d);
	}
	return [B(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, V = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = ue(t, n);
		if (this.el = e.createElement(l, r), z.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = z.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(S)) {
					let t = u[o++], n = i.getAttribute(e).split(C), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? fe : r[1] === "?" ? pe : r[1] === "@" ? me : W
					}), i.removeAttribute(e);
				} else e.startsWith(C) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (P.test(i.tagName)) {
					let e = i.textContent.split(C), t = e.length - 1;
					if (t > 0) {
						i.textContent = b ? b.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], E()), z.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], E());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === w) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(C, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += C.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = T.createElement("template");
		return n.innerHTML = e, n;
	}
};
function H(e, t, n = e, r) {
	if (t === I) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = D(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = H(e, i._$AS(e, t.values), i, r)), t;
}
var de = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? T).importNode(t, !0);
		z.currentNode = r;
		let i = z.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new U(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new he(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = z.nextNode(), a++);
		}
		return z.currentNode = T, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, U = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = L, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = H(this, e, t), D(e) ? e === L || e == null || e === "" ? (this._$AH !== L && this._$AR(), this._$AH = L) : e !== this._$AH && e !== I && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? se(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== L && D(this._$AH) ? this._$AA.nextSibling.data = e : this.T(T.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = V.createElement(B(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new de(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = R.get(e.strings);
		return t === void 0 && R.set(e.strings, t = new V(e)), t;
	}
	k(t) {
		O(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(E()), this.O(E()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = ae(e).nextSibling;
			ae(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, W = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = L, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = L;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = H(this, e, t, 0), a = !D(e) || e !== this._$AH && e !== I, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = H(this, r[n + o], t, o), s === I && (s = this._$AH[o]), a ||= !D(s) || s !== this._$AH[o], s === L ? e = L : e !== L && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === L ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, fe = class extends W {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === L ? void 0 : e;
	}
}, pe = class extends W {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== L);
	}
}, me = class extends W {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = H(this, e, t, 0) ?? L) === I) return;
		let n = this._$AH, r = e === L && n !== L || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== L && (n === L || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, he = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		H(this, e);
	}
};
(0, y.litHtmlPolyfillSupport)?.(V, U), (y.litHtmlVersions ??= []).push("3.3.3");
var ge = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new U(t.insertBefore(E(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, G = globalThis, K = class extends v {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = ge(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return I;
	}
};
K._$litElement$ = !0, K.finalized = !0, G.litElementHydrateSupport?.({ LitElement: K }), (0, G.litElementPolyfillSupport)?.({ LitElement: K }), (G.litElementVersions ??= []).push("4.2.2");
// src/card-strings.ts
var q = {
	status_learning: "Learning",
	status_watch: "Watching",
	status_check: "Check",
	status_failed: "Failed",
	status_battery: "Battery {level}%",
	last_change: "Last change",
	hero_need1: "{count} devices",
	hero_need1_one: "One device",
	hero_need: "need you.",
	hero_need_one: "needs you.",
	hero_sub: "{ok} of {total} in rhythm.",
	hero_learn1: "Pulse",
	hero_learn2: "is learning.",
	flag_silent: "Silent for {span}",
	span_minutes: "{n} minutes",
	span_hours: "{n} hours",
	span_hour: "1 hour",
	span_days: "{n} days",
	span_day: "1 day",
	days_ago: "{n} days ago",
	day_ago: "yesterday",
	today: "today",
	batteries: "Batteries",
	sent_more: "And {count} more.",
	group_need: "Needs you",
	card_name: "Pulse",
	card_and_more: "and {n} more",
	card_open: "Open",
	card_all_ok: "All in rhythm",
	card_devices_n: "{n} devices",
	card_postponed: "{n} postponed",
	card_buy: "To buy:",
	card_bat_low: "{n} running low",
	card_bat_low_one: "1 running low",
	card_bat_ok: "Batteries are fine",
	card_bat_soon: "Due in the next 8 weeks",
	card_due_now: "now",
	card_due_tomorrow: "tomorrow",
	card_due_days: "~ {n} days",
	card_due_weeks: "~ {n} weeks",
	card_due_months: "~ {n} months",
	card_last_none: "No change recorded yet",
	card_not_loaded: "Pulse is not running",
	card_desc: "Which devices went quiet and which batteries are due",
	card_variant: "Variant",
	card_variant_tile: "Tile: one sentence and a heartbeat",
	card_variant_overview: "Overview: devices that need you",
	card_variant_batteries: "Batteries: shopping list and what runs out next",
	card_area: "Only this area",
	card_rows: "Devices shown",
	card_watch: "Also show devices Pulse is watching"
}, _e = {
	en: q,
	de: {
		status_learning: "Lernt",
		status_watch: "Im Blick",
		status_check: "Prüfen",
		status_failed: "Ausgefallen",
		status_battery: "Batterie {level} %",
		last_change: "Zuletzt gewechselt",
		hero_need1: "{count} Geräte",
		hero_need1_one: "Ein Gerät",
		hero_need: "brauchen dich.",
		hero_need_one: "braucht dich.",
		hero_sub: "{ok} von {total} im Takt.",
		hero_learn1: "Pulse",
		hero_learn2: "lernt noch.",
		flag_silent: "Seit {span} still",
		span_minutes: "{n} Minuten",
		span_hours: "{n} Stunden",
		span_hour: "1 Stunde",
		span_days: "{n} Tagen",
		span_day: "1 Tag",
		days_ago: "vor {n} Tagen",
		day_ago: "gestern",
		today: "heute",
		batteries: "Batterien",
		sent_more: "Und {count} weitere.",
		group_need: "Braucht dich",
		card_name: "Pulse",
		card_and_more: "und {n} weitere",
		card_open: "Öffnen",
		card_all_ok: "Alles im Takt",
		card_devices_n: "{n} Geräte",
		card_postponed: "{n} verschoben",
		card_buy: "Einkaufen:",
		card_bat_low: "{n} bald leer",
		card_bat_low_one: "1 bald leer",
		card_bat_ok: "Batterien sind gut",
		card_bat_soon: "In den nächsten 8 Wochen fällig",
		card_due_now: "jetzt",
		card_due_tomorrow: "morgen",
		card_due_days: "~ {n} Tage",
		card_due_weeks: "~ {n} Wochen",
		card_due_months: "~ {n} Monate",
		card_last_none: "Noch kein Wechsel eingetragen",
		card_not_loaded: "Pulse läuft nicht",
		card_desc: "Welche Geräte still sind und welche Batterien fällig werden",
		card_variant: "Variante",
		card_variant_tile: "Kachel: ein Satz und ein Herzschlag",
		card_variant_overview: "Übersicht: Geräte, die dich brauchen",
		card_variant_batteries: "Batterien: Einkaufszettel und was als Nächstes leer wird",
		card_area: "Nur dieser Bereich",
		card_rows: "Angezeigte Geräte",
		card_watch: "Auch Geräte „Im Blick“ zeigen"
	},
	fr: {
		status_learning: "Apprend",
		status_watch: "À surveiller",
		status_check: "À vérifier",
		status_failed: "En panne",
		status_battery: "Pile {level} %",
		last_change: "Dernier changement",
		hero_need1: "{count} appareils",
		hero_need1_one: "Un appareil",
		hero_need: "ont besoin de vous.",
		hero_need_one: "a besoin de vous.",
		hero_sub: "{ok} sur {total} en rythme.",
		hero_learn1: "Pulse",
		hero_learn2: "apprend encore.",
		flag_silent: "Silencieux depuis {span}",
		span_minutes: "{n} minutes",
		span_hours: "{n} heures",
		span_hour: "1 heure",
		span_days: "{n} jours",
		span_day: "1 jour",
		days_ago: "il y a {n} jours",
		day_ago: "hier",
		today: "aujourd’hui",
		batteries: "Piles",
		sent_more: "Et {count} de plus.",
		group_need: "À traiter",
		card_name: "Pulse",
		card_and_more: "et {n} autres",
		card_open: "Ouvrir",
		card_all_ok: "Tout est en rythme",
		card_devices_n: "{n} appareils",
		card_postponed: "{n} reporté(s)",
		card_buy: "À acheter :",
		card_bat_low: "{n} bientôt vides",
		card_bat_low_one: "1 bientôt vide",
		card_bat_ok: "Les piles vont bien",
		card_bat_soon: "À changer dans les 8 semaines",
		card_due_now: "maintenant",
		card_due_tomorrow: "demain",
		card_due_days: "~ {n} jours",
		card_due_weeks: "~ {n} semaines",
		card_due_months: "~ {n} mois",
		card_last_none: "Aucun changement noté",
		card_not_loaded: "Pulse ne tourne pas",
		card_desc: "Quels appareils se sont tus et quelles piles changer",
		card_variant: "Variante",
		card_variant_tile: "Tuile : une phrase et un battement",
		card_variant_overview: "Vue d’ensemble : appareils à traiter",
		card_variant_batteries: "Piles : liste d’achats et prochaines à changer",
		card_area: "Seulement cette pièce",
		card_rows: "Appareils affichés",
		card_watch: "Montrer aussi les appareils à surveiller"
	},
	es: {
		status_learning: "Aprendiendo",
		status_watch: "En observación",
		status_check: "Revisar",
		status_failed: "Sin respuesta",
		status_battery: "Pila {level} %",
		last_change: "Último cambio",
		hero_need1: "{count} dispositivos",
		hero_need1_one: "Un dispositivo",
		hero_need: "te necesitan.",
		hero_need_one: "te necesita.",
		hero_sub: "{ok} de {total} en ritmo.",
		hero_learn1: "Pulse",
		hero_learn2: "está aprendiendo.",
		flag_silent: "En silencio desde hace {span}",
		span_minutes: "{n} minutos",
		span_hours: "{n} horas",
		span_hour: "1 hora",
		span_days: "{n} días",
		span_day: "1 día",
		days_ago: "hace {n} días",
		day_ago: "ayer",
		today: "hoy",
		batteries: "Pilas",
		sent_more: "Y {count} más.",
		group_need: "Te necesitan",
		card_name: "Pulse",
		card_and_more: "y {n} más",
		card_open: "Abrir",
		card_all_ok: "Todo a su ritmo",
		card_devices_n: "{n} dispositivos",
		card_postponed: "{n} pospuesto(s)",
		card_buy: "Comprar:",
		card_bat_low: "{n} casi agotadas",
		card_bat_low_one: "1 casi agotada",
		card_bat_ok: "Las pilas están bien",
		card_bat_soon: "Por cambiar en 8 semanas",
		card_due_now: "ahora",
		card_due_tomorrow: "mañana",
		card_due_days: "~ {n} días",
		card_due_weeks: "~ {n} semanas",
		card_due_months: "~ {n} meses",
		card_last_none: "Ningún cambio anotado",
		card_not_loaded: "Pulse no está en marcha",
		card_desc: "Qué dispositivos callan y qué pilas tocan",
		card_variant: "Variante",
		card_variant_tile: "Mosaico: una frase y un latido",
		card_variant_overview: "Resumen: dispositivos que te necesitan",
		card_variant_batteries: "Pilas: lista de compra y las próximas en agotarse",
		card_area: "Solo esta área",
		card_rows: "Dispositivos mostrados",
		card_watch: "Mostrar también los que están en observación"
	},
	nl: {
		status_learning: "Leert",
		status_watch: "In de gaten",
		status_check: "Controleren",
		status_failed: "Uitgevallen",
		status_battery: "Batterij {level}%",
		last_change: "Laatst vervangen",
		hero_need1: "{count} apparaten",
		hero_need1_one: "Eén apparaat",
		hero_need: "hebben je nodig.",
		hero_need_one: "heeft je nodig.",
		hero_sub: "{ok} van {total} in ritme.",
		hero_learn1: "Pulse",
		hero_learn2: "leert nog.",
		flag_silent: "Al {span} stil",
		span_minutes: "{n} minuten",
		span_hours: "{n} uur",
		span_hour: "1 uur",
		span_days: "{n} dagen",
		span_day: "1 dag",
		days_ago: "{n} dagen geleden",
		day_ago: "gisteren",
		today: "vandaag",
		batteries: "Batterijen",
		sent_more: "En nog {count}.",
		group_need: "Heeft je nodig",
		card_name: "Pulse",
		card_and_more: "en nog {n}",
		card_open: "Openen",
		card_all_ok: "Alles in het ritme",
		card_devices_n: "{n} apparaten",
		card_postponed: "{n} uitgesteld",
		card_buy: "Kopen:",
		card_bat_low: "{n} bijna leeg",
		card_bat_low_one: "1 bijna leeg",
		card_bat_ok: "Batterijen zijn in orde",
		card_bat_soon: "Aan de beurt binnen 8 weken",
		card_due_now: "nu",
		card_due_tomorrow: "morgen",
		card_due_days: "~ {n} dagen",
		card_due_weeks: "~ {n} weken",
		card_due_months: "~ {n} maanden",
		card_last_none: "Nog geen wissel genoteerd",
		card_not_loaded: "Pulse draait niet",
		card_desc: "Welke apparaten stil zijn en welke batterijen aan de beurt zijn",
		card_variant: "Variant",
		card_variant_tile: "Tegel: één zin en een hartslag",
		card_variant_overview: "Overzicht: apparaten die je nodig hebben",
		card_variant_batteries: "Batterijen: boodschappenlijst en wat als eerste leeg raakt",
		card_area: "Alleen deze ruimte",
		card_rows: "Getoonde apparaten",
		card_watch: "Ook apparaten ‘in de gaten’ tonen"
	},
	it: {
		status_learning: "In apprendimento",
		status_watch: "Da tenere d’occhio",
		status_check: "Da controllare",
		status_failed: "Guasto",
		status_battery: "Batteria {level}%",
		last_change: "Ultimo cambio",
		hero_need1: "{count} dispositivi",
		hero_need1_one: "Un dispositivo",
		hero_need: "hanno bisogno di te.",
		hero_need_one: "ha bisogno di te.",
		hero_sub: "{ok} su {total} a ritmo.",
		hero_learn1: "Pulse",
		hero_learn2: "sta imparando.",
		flag_silent: "Tace da {span}",
		span_minutes: "{n} minuti",
		span_hours: "{n} ore",
		span_hour: "1 ora",
		span_days: "{n} giorni",
		span_day: "1 giorno",
		days_ago: "{n} giorni fa",
		day_ago: "ieri",
		today: "oggi",
		batteries: "Batterie",
		sent_more: "E altri {count}.",
		group_need: "Serve il tuo aiuto",
		card_name: "Pulse",
		card_and_more: "e altri {n}",
		card_open: "Apri",
		card_all_ok: "Tutto a ritmo",
		card_devices_n: "{n} dispositivi",
		card_postponed: "{n} rimandati",
		card_buy: "Da comprare:",
		card_bat_low: "{n} quasi scariche",
		card_bat_low_one: "1 quasi scarica",
		card_bat_ok: "Le batterie sono a posto",
		card_bat_soon: "Da cambiare entro 8 settimane",
		card_due_now: "ora",
		card_due_tomorrow: "domani",
		card_due_days: "~ {n} giorni",
		card_due_weeks: "~ {n} settimane",
		card_due_months: "~ {n} mesi",
		card_last_none: "Nessun cambio registrato",
		card_not_loaded: "Pulse non è attivo",
		card_desc: "Quali dispositivi tacciono e quali batterie cambiare",
		card_variant: "Variante",
		card_variant_tile: "Riquadro: una frase e un battito",
		card_variant_overview: "Panoramica: dispositivi da controllare",
		card_variant_batteries: "Batterie: lista della spesa e le prossime da cambiare",
		card_area: "Solo quest’area",
		card_rows: "Dispositivi mostrati",
		card_watch: "Mostra anche quelli da tenere d’occhio"
	},
	pl: {
		status_learning: "Uczy się",
		status_watch: "Pod obserwacją",
		status_check: "Sprawdź",
		status_failed: "Awaria",
		status_battery: "Bateria {level}%",
		last_change: "Ostatnia wymiana",
		hero_need1: "Urządzenia: {count}",
		hero_need1_one: "Jedno urządzenie",
		hero_need: "czekają na ciebie.",
		hero_need_one: "czeka na ciebie.",
		hero_sub: "{ok} z {total} w rytmie.",
		hero_learn1: "Pulse",
		hero_learn2: "się uczy.",
		flag_silent: "Cisza od {span}",
		span_minutes: "{n} minut",
		span_hours: "{n} godzin",
		span_hour: "godziny",
		span_days: "{n} dni",
		span_day: "doby",
		days_ago: "{n} dni temu",
		day_ago: "wczoraj",
		today: "dziś",
		batteries: "Baterie",
		sent_more: "I jeszcze {count}.",
		group_need: "Wymaga uwagi",
		card_name: "Pulse",
		card_and_more: "i jeszcze {n}",
		card_open: "Otwórz",
		card_all_ok: "Wszystko w rytmie",
		card_devices_n: "Urządzenia: {n}",
		card_postponed: "Odłożone: {n}",
		card_buy: "Do kupienia:",
		card_bat_low: "Prawie puste: {n}",
		card_bat_low_one: "Prawie puste: 1",
		card_bat_ok: "Baterie w porządku",
		card_bat_soon: "Do wymiany w ciągu 8 tygodni",
		card_due_now: "teraz",
		card_due_tomorrow: "jutro",
		card_due_days: "~ {n} dni",
		card_due_weeks: "~ {n} tyg.",
		card_due_months: "~ {n} mies.",
		card_last_none: "Brak zapisanej wymiany",
		card_not_loaded: "Pulse nie działa",
		card_desc: "Które urządzenia milczą i które baterie wymienić",
		card_variant: "Wariant",
		card_variant_tile: "Kafelek: jedno zdanie i puls",
		card_variant_overview: "Przegląd: urządzenia wymagające uwagi",
		card_variant_batteries: "Baterie: lista zakupów i co skończy się najpierw",
		card_area: "Tylko ten obszar",
		card_rows: "Pokazane urządzenia",
		card_watch: "Pokaż też urządzenia pod obserwacją"
	},
	pt: {
		status_learning: "Aprendendo",
		status_watch: "Observando",
		status_check: "Verificar",
		status_failed: "Falhou",
		status_battery: "Bateria {level}%",
		last_change: "Última troca",
		hero_need1: "{count} dispositivos",
		hero_need1_one: "Um dispositivo",
		hero_need: "precisam de você.",
		hero_need_one: "precisa de você.",
		hero_sub: "{ok} de {total} no ritmo.",
		hero_learn1: "O Pulse",
		hero_learn2: "está aprendendo.",
		flag_silent: "Em silêncio há {span}",
		span_minutes: "{n} minutos",
		span_hours: "{n} horas",
		span_hour: "1 hora",
		span_days: "{n} dias",
		span_day: "1 dia",
		days_ago: "há {n} dias",
		day_ago: "ontem",
		today: "hoje",
		batteries: "Baterias",
		sent_more: "E mais {count}.",
		group_need: "Precisam de você",
		card_name: "Pulse",
		card_and_more: "e mais {n}",
		card_open: "Abrir",
		card_all_ok: "Tudo no ritmo",
		card_devices_n: "{n} dispositivos",
		card_postponed: "{n} adiado(s)",
		card_buy: "Comprar:",
		card_bat_low: "{n} quase vazias",
		card_bat_low_one: "1 quase vazia",
		card_bat_ok: "As baterias estão bem",
		card_bat_soon: "Vencem nas próximas 8 semanas",
		card_due_now: "agora",
		card_due_tomorrow: "amanhã",
		card_due_days: "~ {n} dias",
		card_due_weeks: "~ {n} semanas",
		card_due_months: "~ {n} meses",
		card_last_none: "Nenhuma troca registrada",
		card_not_loaded: "O Pulse não está rodando",
		card_desc: "Quais dispositivos ficaram em silêncio e quais baterias trocar",
		card_variant: "Variante",
		card_variant_tile: "Bloco: uma frase e um batimento",
		card_variant_overview: "Visão geral: dispositivos que precisam de você",
		card_variant_batteries: "Baterias: lista de compras e as próximas a acabar",
		card_area: "Só esta área",
		card_rows: "Dispositivos exibidos",
		card_watch: "Mostrar também os em observação"
	}
};
function J(e, t, n = {}) {
	return (_e[e.slice(0, 2).toLowerCase()] ?? q)[t].replace(/\{(\w+)\}/g, (e, t) => t in n ? String(n[t]) : e);
}
// src/card-logic.ts
var Y = [
	"tile",
	"overview",
	"batteries"
], ve = 10, ye = 5, X = 86400;
function be(e) {
	return typeof e == "string" && Y.some((t) => t === e);
}
function Z(e) {
	let t = Object(e), n = Reflect.get(t, "variant"), r = Reflect.get(t, "area_id"), i = Number(Reflect.get(t, "rows")), a = Reflect.get(t, "show_watch");
	return {
		type: "custom:pulse-card",
		variant: be(n) ? n : "overview",
		...typeof r == "string" && r ? { area_id: r } : {},
		rows: Number.isFinite(i) && i >= 1 ? Math.min(ve, Math.round(i)) : ye,
		show_watch: a !== !1
	};
}
function xe(e, t) {
	return {
		type: "pulse/card",
		language: t,
		limit: e.variant === "tile" ? 3 : e.rows,
		...e.area_id ? { area_id: e.area_id } : {}
	};
}
function Se(e, t) {
	let n = Math.max(0, t);
	if (Math.round(n / 60) < 60) return J(e, "span_minutes", { n: Math.max(1, Math.round(n / 60)) });
	if (Math.round(n / 3600) < 48) {
		let t = Math.round(n / 3600);
		return t <= 1 ? J(e, "span_hour") : J(e, "span_hours", { n: t });
	}
	let r = Math.round(n / X);
	return r <= 1 ? J(e, "span_day") : J(e, "span_days", { n: r });
}
var Ce = {
	failed: "status_failed",
	check: "status_check",
	watch: "status_watch",
	learning: "status_learning"
};
function we(e, t, n) {
	if (e.silence_start !== null && (e.status === "failed" || e.status === "check")) return J(n, "flag_silent", { span: Se(n, t - e.silence_start) });
	if (e.battery !== null && (e.reason_key ?? "").startsWith("battery")) return J(n, "status_battery", { level: Math.round(e.battery) });
	let r = Ce[e.status];
	return r ? J(n, r) : e.reason;
}
function Te(e, t, n) {
	let r = (e - t) / X;
	return r < .5 ? J(n, "card_due_now") : r < 1.5 ? J(n, "card_due_tomorrow") : r < 14 ? J(n, "card_due_days", { n: Math.round(r) }) : r < 60 ? J(n, "card_due_weeks", { n: Math.round(r / 7) }) : J(n, "card_due_months", { n: Math.round(r / 30) });
}
function Ee(e, t, n) {
	let r = Math.floor((t - e) / X);
	return r <= 0 ? J(n, "today") : r === 1 ? J(n, "day_ago") : J(n, "days_ago", { n: r });
}
function De(e, t) {
	let n = e.summary, r = n?.problems ?? 0;
	return r === 1 ? [
		J(t, "hero_need1_one"),
		J(t, "hero_need_one"),
		!0
	] : r > 1 ? [
		J(t, "hero_need1", { count: r }),
		J(t, "hero_need"),
		!0
	] : n && n.total > 0 && n.learning === n.total ? [
		J(t, "hero_learn1"),
		J(t, "hero_learn2"),
		!1
	] : [
		J(t, "card_all_ok"),
		"",
		!1
	];
}
function Oe(e, t) {
	return (e.devices ?? []).filter((e) => t.show_watch || e.status !== "watch").slice(0, t.rows);
}
function ke(e, t) {
	let n = (e.devices ?? []).filter((e) => t.show_watch || e.status !== "watch");
	return Math.max(0, n.length - t.rows) + (e.more ?? 0);
}
function Ae(e, t) {
	let n = (e.devices ?? []).filter((e) => e.status !== "watch").map((e) => e.name), r = e.summary?.problems ?? n.length, i = n.slice(0, 2).join(", "), a = r - Math.min(2, n.length);
	return a > 0 ? `${i} ${J(t, "card_and_more", { n: a })}` : i;
}
function je(e) {
	return e.variant === "tile" ? {
		columns: 6,
		rows: 2,
		min_columns: 6,
		min_rows: 2
	} : {
		columns: 12,
		min_columns: 6
	};
}
function Me(e) {
	return e.variant === "tile" ? 2 : 3 + e.rows;
}
function Ne(e, t) {
	return e <= 0 ? J(t, "card_bat_ok") : e === 1 ? J(t, "card_bat_low_one") : J(t, "card_bat_low", { n: e });
}
function Pe(e, t) {
	return e <= 0 ? J(t, "card_bat_ok") : `${J(t, "batteries")}: ${Ne(e, t)}`;
}
// src/ha.ts
function Fe(e, t = !1) {
	t ? history.replaceState(null, "", e) : history.pushState(null, "", e), window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: t } }));
}
function Ie(e, t) {
	customElements.get(e) || customElements.define(e, t);
}
// src/styles.ts
var Le = o`
  :host {
    --pu-accent: var(--pulse-accent, var(--pulse-accent-default, #6d5dfc));
    --pu-accent-hi: var(--pulse-accent-hi, var(--pulse-accent-hi-default, #a99fff));
    /* Flächen-Akzent für Knöpfe mit weißer Schrift (≥ 4,5:1); dunkel setzt das Panel #6f5cff */
    --pu-accent-fill: var(--pulse-accent-fill, var(--pulse-accent-fill-default, var(--pu-accent)));
    --pu-ok: var(--success-color, #43a047);
    --pu-warn: var(--warning-color, #ffa600);
    --pu-crit: var(--error-color, #db4437);
    --pu-muted: var(--secondary-text-color);
    --pu-line: var(--divider-color, rgba(127, 127, 127, 0.2));
    --pu-card: var(--card-background-color, var(--ha-card-background, #fff));
    --pu-fill: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
    --pu-track: color-mix(in srgb, var(--primary-text-color) 10%, transparent);
    /* Segment aktiv und Blatt: das Panel setzt im Dunkelmodus hellere Flächen (iOS „erhöht“) */
    --pu-raised: var(--pulse-raised, var(--pu-card));
    --pu-ink: var(--primary-text-color);
    --pu-faint: color-mix(in srgb, var(--secondary-text-color) 82%, transparent);
    /* Neutrale Balken bei Problemgeräten: Farbe nur am Problem selbst */
    --pu-neutral: color-mix(in srgb, var(--pu-ink) 35%, transparent);
    --pu-warn-text: var(
      --pulse-warn-text,
      color-mix(in srgb, var(--pu-warn) 55%, var(--primary-text-color))
    );
    --pu-crit-text: color-mix(in srgb, var(--pu-crit) 88%, var(--primary-text-color));
    --pu-ok-text: color-mix(in srgb, var(--pu-ok) 72%, var(--primary-text-color));
    /* 0 % = kein Leuchten (hell); das Panel setzt dunkel 55 % */
    --pu-glow-strength: var(--pulse-glow-strength, 0%);
    --pu-mono: ui-monospace, 'SF Mono', SFMono-Regular, Menlo, Consolas, monospace;
    --pu-display: -apple-system, BlinkMacSystemFont, 'SF Pro Display', var(--ha-font-family-body, Roboto), system-ui, sans-serif;
    --pu-grad-text: var(--pulse-grad-text, linear-gradient(90deg, #5b4bf0, #8676ff));
    /* Schriftgrößen (Minimum 11 px) */
    --pu-fs-11: 11px;
    --pu-fs-13: 13px;
    --pu-fs-15: 15px;
    --pu-fs-17: 17px;
    --pu-fs-20: 20px;
    --pu-fs-28: 28px;
    --pu-fs-42: 42px;
    --pu-fs-56: 56px;
    /* Abstände und Radien */
    --pu-sp-4: 4px;
    --pu-sp-8: 8px;
    --pu-sp-12: 12px;
    --pu-sp-16: 16px;
    --pu-sp-24: 24px;
    --pu-sp-32: 32px;
    --pu-sp-48: 48px;
    --pu-r-8: 8px;
    --pu-r-12: 12px;
    --pu-r-20: 20px;
    --pu-r-full: 999px;
    /* Gemeinsame Spalten der Monitor-Zeilen (Übersicht + Geräte): Name | Leiste | Status · Zeit */
    --pu-col-name: minmax(0, 320px);
    --pu-col-state: 210px;
    --pu-col-gap: clamp(12px, 2.2cqi, 24px);
    /* Touch-Ziele: auf dem Handy mindestens 44 px (Apple HIG) */
    --pu-hit: 36px;
  }
  @media (pointer: coarse), (max-width: 600px) {
    :host {
      --pu-hit: 44px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    :host *,
    :host *::before,
    :host *::after {
      animation-duration: 0.01ms !important;
      transition-duration: 0.01ms !important;
    }
  }
`;
o`
  /* FLODEs Pillen-Knopf (.save) – .primary mit Akzent-Verlauf */
  .pbtn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: var(--pu-hit);
    padding: 0 16px;
    border: 0;
    border-radius: calc(var(--pu-hit) / 2);
    font: inherit;
    font-size: var(--pu-fs-15);
    font-weight: 500;
    white-space: nowrap;
    cursor: pointer;
    color: var(--primary-text-color);
    background: var(--pu-fill);
    --mdc-icon-size: 18px;
    -webkit-tap-highlight-color: transparent;
    transition: filter 0.15s, transform 0.1s;
  }
  /* Hover nur mit Maus – auf Touch bliebe er nach dem Tippen hängen */
  @media (hover: hover) {
    .pbtn:hover {
      filter: brightness(1.06);
    }
    button.row:hover,
    .row.tappable:hover {
      background: color-mix(in srgb, var(--primary-text-color) 4%, transparent);
    }
  }
  .pbtn:active {
    transform: scale(0.98);
  }
  /* Einfarbig: weiße Schrift auf dem Flächen-Akzent bleibt in hell und dunkel ≥ 4,5:1 */
  .pbtn.primary {
    color: #fff;
    background: var(--pu-accent-fill);
  }
  .pbtn:focus-visible {
    outline: 3px solid color-mix(in srgb, var(--pu-accent) 45%, transparent);
    outline-offset: 2px;
  }
  /* Abschnitt einer Inset-Liste */
  .section {
    display: grid;
    gap: 6px;
    min-width: 0;
  }
  .section-title {
    margin: 0;
    padding: 0 2px;
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--pu-muted);
  }
  .section-foot {
    margin: 0;
    padding: 0 2px;
    font-size: var(--pu-fs-13);
    line-height: 1.4;
    color: var(--pu-muted);
  }
  .list {
    border: 1px solid var(--pu-line);
    border-radius: var(--pu-r-20);
    background: var(--pu-card);
    overflow: hidden;
  }
  .row {
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    min-height: max(48px, var(--pu-hit));
    padding: 6px 16px;
    box-sizing: border-box;
    width: 100%;
    border: 0;
    background: none;
    color: var(--primary-text-color);
    font: inherit;
    font-size: var(--pu-fs-15);
    text-align: start;
  }
  /* Trennlinie eingerückt wie in iOS (beginnt am Text, nicht am Rand) */
  .row + .row::before {
    content: '';
    position: absolute;
    top: 0;
    right: 0;
    left: var(--inset, 16px);
    border-top: 1px solid var(--pu-line);
  }
  /* Zeilen mit 20-px-Symbol: Trennlinie beginnt am Text (16 + 20 + 12) */
  .row.has-icon {
    --inset: 48px;
  }
  .row > .ico {
    flex: none;
    color: var(--pu-muted);
    --mdc-icon-size: 20px;
  }
  .row > .ico.t-crit {
    color: var(--pu-crit-text);
  }
  .row > .ico.t-warn {
    color: var(--pu-warn-text);
  }
  button.row,
  .row.tappable {
    cursor: pointer;
    transition: background 0.15s;
    -webkit-tap-highlight-color: transparent;
  }
  button.row:active,
  .row.tappable:active {
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
  }
  button.row:focus-visible,
  .row.tappable:focus-visible {
    outline: 2px solid var(--pu-accent);
    outline-offset: -2px;
  }
  .row .label {
    flex: 1;
    min-width: 0;
    display: grid;
  }
  .row .label small {
    font-size: var(--pu-fs-13);
    line-height: 1.35;
    color: var(--pu-muted);
    text-wrap: pretty;
  }
  /* Schalter in tippbaren Zeilen: die Zeile schaltet, der Schalter zeigt nur an */
  .row.tappable ha-switch {
    pointer-events: none;
  }
  .row .value {
    flex: none;
    max-width: 55%;
    color: var(--pu-muted);
    text-align: end;
    font-variant-numeric: tabular-nums;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .row .chev {
    flex: none;
    margin-inline-end: -6px;
    color: var(--pu-muted);
    --mdc-icon-size: 20px;
  }
  .row.action {
    color: var(--pu-accent);
    font-weight: 500;
  }
  .muted {
    color: var(--pu-muted);
  }
`, o`
  .grad {
    background: var(--pu-grad-text);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }
  .cap {
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--pu-muted);
  }
  /* Mono nur für Achsen; Zeiten in Systemschrift mit gleich breiten Ziffern */
  .mono {
    font-family: var(--pu-mono);
    font-variant-numeric: tabular-nums;
  }
  .num {
    font-variant-numeric: tabular-nums;
  }
  .t-crit {
    color: var(--pu-crit-text);
  }
  .t-warn {
    color: var(--pu-warn-text);
  }
  .t-ok {
    color: var(--pu-ok-text);
  }
  .t-muted {
    color: var(--pu-muted);
  }
`, o`
  .axis,
  .rowgrid {
    display: grid;
    grid-template-columns: var(--pu-col-name) minmax(0, 1fr) var(--pu-col-state);
    gap: var(--pu-col-gap);
    align-items: center;
  }
  .axis {
    padding: var(--pu-sp-12) 0 2px;
    font-size: var(--pu-fs-11);
    color: var(--pu-faint);
  }
  .axis .days {
    display: grid;
    text-align: center;
  }
  /* Heute hervorgehoben */
  .axis .days span:last-child {
    color: var(--pu-ink);
    font-weight: 600;
  }
  .axis .right {
    text-align: end;
  }
  .grp {
    display: flex;
    gap: var(--pu-sp-8);
    padding: var(--pu-sp-24) 0 var(--pu-sp-8);
    font-size: 12px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: var(--pu-muted);
  }
  .grp .count::before {
    content: '· ';
  }
  .nm {
    display: flex;
    align-items: center;
    gap: var(--pu-sp-12);
    min-width: 0;
  }
  .nm > ha-icon {
    flex: none;
    color: var(--pu-muted);
    --mdc-icon-size: 20px;
  }
  /* Name immer in Textfarbe – die Statusfarbe steht höchstens am Symbol */
  .nm > ha-icon.t-crit {
    color: var(--pu-crit-text);
  }
  .nm > ha-icon.t-warn {
    color: var(--pu-warn-text);
  }
  /* Name (+ Stern) und Raum: nebeneinander, auf dem Handy untereinander */
  .who {
    flex: 1;
    display: flex;
    align-items: center;
    gap: var(--pu-sp-12);
    min-width: 0;
  }
  .title {
    display: inline-flex;
    align-items: center;
    gap: var(--pu-sp-4);
    flex: 0 0 auto;
    min-width: 0;
    max-width: 100%;
  }
  /* Wichtiges Gerät: kleiner Stern in Akzentfarbe hinter dem Namen */
  .star {
    display: inline-flex;
    flex: none;
    color: var(--pu-accent);
    --mdc-icon-size: 14px;
  }
  /* Erst weicht der Raum, dann der Name */
  .nm b {
    flex: 0 1 auto;
    max-width: 100%;
    min-width: 0;
    font-size: var(--pu-fs-15);
    font-weight: 600;
    color: var(--pu-ink);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  /* Raum rechtsbündig an der Leiste; lange Raumnamen zweizeilig statt abgeschnitten */
  .room {
    flex: 0 100 auto;
    margin-left: auto;
    text-align: end;
    min-width: 0;
    overflow: hidden;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    hyphens: auto;
    font-size: var(--pu-fs-13);
    line-height: 1.25;
    color: var(--pu-faint);
  }
  .st {
    min-width: 0;
    font-size: var(--pu-fs-13);
    color: var(--pu-muted);
    text-align: end;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .st b {
    font-weight: 600;
  }
  @container (max-width: 860px) {
    .monitor {
      --pu-col-name: minmax(160px, 30%);
      --pu-col-state: minmax(90px, 18%);
    }
    .room,
    .st .sep,
    .st b + .sep + .time {
      display: none;
    }
  }
  @container (max-width: 600px) {
    .axis {
      grid-template-columns: minmax(0, 1fr);
    }
    .axis > span {
      display: none;
    }
    .rowgrid {
      grid-template-columns: minmax(0, 1fr) auto;
      gap: var(--pu-sp-8) var(--pu-sp-12);
      padding: var(--pu-sp-12) 0 18px;
    }
    .rowgrid pulse-rhythm {
      grid-column: 1 / -1;
      grid-row: 2;
      --rhythm-height: 22px;
    }
    .nm > ha-icon {
      display: none;
    }
    /* Raum klein unter dem Namen */
    .who {
      flex-direction: column;
      align-items: flex-start;
      gap: 2px;
    }
    .room {
      display: block;
      margin-left: 0;
      text-align: start;
      white-space: nowrap;
      text-overflow: ellipsis;
      max-width: 100%;
    }
    .nm b {
      white-space: normal;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
    .grp {
      justify-content: space-between;
    }
    .grp .count::before {
      content: none;
    }
  }
`;
// src/pulse-card.ts
var Re = "/pulse";
function Q(e) {
	return e?.language ?? "en";
}
var $ = F`<span class="logo" aria-hidden="true"
  ><svg viewBox="0 0 16 16">
    <polyline
      points="1,9 5,9 7,4 9,13 11,7 15,7"
      fill="none"
      stroke="#a99fff"
      stroke-width="1.6"
      stroke-linejoin="round"
    /></svg
></span>`, ze = class extends K {
	static {
		this.properties = {
			hass: { attribute: !1 },
			_config: { state: !0 },
			_data: { state: !0 }
		};
	}
	constructor() {
		super(), this.subscribedTo = "", this._config = Z({}), this._data = void 0;
	}
	static getConfigElement() {
		return document.createElement("pulse-card-editor");
	}
	static getStubConfig() {
		return { variant: "overview" };
	}
	setConfig(e) {
		this._config = Z(e);
	}
	getCardSize() {
		return Me(this._config);
	}
	getGridOptions() {
		return je(this._config);
	}
	connectedCallback() {
		super.connectedCallback(), this.subscribe();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.drop();
	}
	updated(e) {
		(e.has("hass") || e.has("_config")) && this.subscribe();
	}
	subscribe() {
		let e = this.hass;
		if (!e || !this.isConnected) return;
		let t = xe(this._config, Q(e)), n = JSON.stringify(t);
		n !== this.subscribedTo && (this.drop(), this.subscribedTo = n, this.unsubscribe = e.connection.subscribeMessage((e) => {
			this._data = e;
		}, t), this.unsubscribe.catch(() => {
			this._data = { loaded: !1 }, this.subscribedTo = "";
		}));
	}
	drop() {
		let e = this.unsubscribe;
		this.unsubscribe = void 0, this.subscribedTo = "", e?.then((e) => e()).catch(() => void 0);
	}
	open(e, t) {
		e.stopPropagation(), Fe(t ? `${Re}?device=${encodeURIComponent(t)}` : Re);
	}
	render() {
		let e = Q(this.hass), t = this._data;
		if (t === void 0) return F`<ha-card class="card loading"></ha-card>`;
		if (!t.loaded) return F`<ha-card class="card"
        ><div class="brand">${$}${J(e, "card_name")}</div>
        <p class="sub">${J(e, "card_not_loaded")}</p></ha-card
      >`;
		switch (this._config.variant) {
			case "tile": return this.renderTile(t, e);
			case "batteries": return this.renderBatteries(t, e);
			default: return this.renderOverview(t, e);
		}
	}
	onTileKey(e) {
		(e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.open(e));
	}
	renderTile(e, t) {
		let n = e.summary?.problems ?? 0, r = n > 0;
		return F`<ha-card
      class="card tile ${r ? "need" : "ok"}"
      tabindex="0"
      role="button"
      @click=${(e) => this.open(e)}
      @keydown=${(e) => this.onTileKey(e)}
    >
      <div class="brand">${$}${J(t, "card_name")}</div>
      <div class="big">
        ${r ? F`<span class="crit"
                >${n === 1 ? J(t, "hero_need1_one") : J(t, "hero_need1", { count: n })}
                ${n === 1 ? J(t, "hero_need_one") : J(t, "hero_need")}</span
              >` : F`<span class="grad">${J(t, "card_all_ok")}</span>`}
      </div>
      <div class="sub">
        ${r ? Ae(e, t) : J(t, "card_devices_n", { n: e.summary?.total ?? 0 })}
      </div>
      <svg class="ecg" viewBox="0 0 160 30" preserveAspectRatio="none" aria-hidden="true">
        <polyline
          points=${r ? "0,18 30,18 38,18 44,4 50,27 56,12 62,18 160,18" : "0,18 30,18 38,18 44,4 50,27 56,12 62,18 100,18 108,18 114,6 120,26 126,14 132,18 160,18"}
        />
      </svg>
    </ha-card>`;
	}
	renderOverview(e, t) {
		let [n, r, i] = De(e, t), a = e.summary, o = Oe(e, this._config), s = ke(e, this._config), c = e.now ?? Date.now() / 1e3, l = [a ? J(t, "hero_sub", {
			ok: a.ok,
			total: a.total
		}).replace(/\.$/, "") : "", a?.postponed ? J(t, "card_postponed", { n: a.postponed }) : ""].filter(Boolean), u = e.last_replaced;
		return F`<ha-card class="card overview" @click=${(e) => this.open(e)}>
      <div class="brand">
        ${$}${J(t, "card_name")}<span class="open">${J(t, "card_open")} ›</span>
      </div>
      <div class="big">${n}${r ? F`<br /><span class=${i ? "crit" : "grad"}>${r}</span>` : L}</div>
      <div class="sub">${l.join(" · ")}</div>
      ${o.length ? F`<div class="line"></div>
              ${o.map((e) => this.renderRow(e, c, t))}
              ${s > 0 ? F`<div class="more">${J(t, "card_and_more", { n: s })}</div>` : L}` : L}
      <div class="line"></div>
      <div class="foot">
        <span><b>${Pe(e.batteries_due_now ?? 0, t)}</b></span>
        <span
          >${J(t, "last_change")}:
          <b>${u ? `${u.name}, ${Ee(u.at, c, t)}` : J(t, "card_last_none")}</b></span
        >
      </div>
    </ha-card>`;
	}
	renderRow(e, t, n) {
		let r = e.status === "failed" || e.status === "check" ? "crit" : "warn";
		return F`<button
      class="dev"
      type="button"
      @click=${(t) => this.open(t, e.id)}
    >
      <ha-icon class="ico ${r}" icon=${e.icon ?? "mdi:help-circle-outline"}></ha-icon>
      <span class="name">${e.name}</span>
      <span class="state ${r}">${we(e, t, n)}</span>
      <span class="days" aria-hidden="true">
        ${e.days.map((e) => F`<i class=${e === "silent" ? r : e}></i>`)}
      </span>
    </button>`;
	}
	renderBatteries(e, t) {
		let n = e.batteries ?? [], r = e.now ?? Date.now() / 1e3, i = Ne(e.batteries_due_now ?? 0, t), a = e.shopping ?? [];
		return F`<ha-card class="card batteries" @click=${(e) => this.open(e)}>
      <div class="brand">${$}${J(t, "batteries")}</div>
      <div class="big small">${i}</div>
      ${a.length ? F`<div class="sub">
              ${J(t, "card_buy")}
              ${a.map((e) => F`<span class="chip">${e.count}× ${e.type}</span>`)}
            </div>` : L}
      ${n.length ? F`<div class="line"></div>
              <div class="hint">${J(t, "card_bat_soon")}</div>
              ${n.map((e) => F`<button class="bat" type="button" @click=${(t) => this.open(t, e.id)}>
                  <span class="name">${e.name}</span>
                  <span class=${e.until <= r ? "warn when" : "when"}>${Te(e.until, r, t)}</span>
                  <span class="bar"
                    ><span
                      class=${e.until <= r ? "warn-fill" : ""}
                      style="width:${Math.max(3, Math.min(100, e.level ?? 0))}%"
                    ></span
                  ></span>
                </button>`)}` : L}
    </ha-card>`;
	}
	static {
		this.styles = [Le, o`
      :host {
        display: block;
      }
      .card {
        padding: 16px;
        height: 100%;
        box-sizing: border-box;
        cursor: pointer;
        color: var(--pu-ink);
      }
      .loading {
        min-height: 96px;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 600;
        font-size: 14px;
      }
      .logo {
        width: 22px;
        height: 22px;
        border-radius: 6px;
        background: #141218;
        display: grid;
        place-items: center;
        flex: none;
      }
      .logo svg {
        width: 16px;
        height: 16px;
      }
      .open {
        margin-left: auto;
        font-size: 12px;
        font-weight: 500;
        color: var(--pu-muted);
      }
      .big {
        font: 800 26px/1.08 var(--pu-display);
        letter-spacing: -0.01em;
        margin: 10px 0 4px;
      }
      .big.small {
        font-size: 22px;
      }
      .crit {
        color: var(--pu-crit-text);
      }
      .warn {
        color: var(--pu-warn-text);
      }
      .grad {
        background: var(--pu-grad-text);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
      }
      .sub {
        font-size: 13px;
        line-height: 1.4;
        color: var(--pu-muted);
        display: flex;
        flex-wrap: wrap;
        gap: 4px 6px;
        align-items: center;
      }
      .line {
        height: 1px;
        background: var(--pu-line);
        margin: 12px 0;
      }
      .dev,
      .bat {
        all: unset;
        box-sizing: border-box;
        width: 100%;
        cursor: pointer;
        display: grid;
        align-items: center;
        border-radius: 8px;
      }
      .dev:focus-visible,
      .bat:focus-visible,
      .tile:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }
      .dev {
        grid-template-columns: 22px 1fr auto;
        gap: 2px 10px;
        padding: 6px 0;
        min-height: 44px;
      }
      .ico {
        --mdc-icon-size: 18px;
      }
      .name {
        font-size: 14px;
        font-weight: 500;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .state {
        font-size: 12px;
        font-weight: 600;
        white-space: nowrap;
      }
      .days {
        grid-column: 2 / 4;
        display: flex;
        gap: 2px;
        height: 5px;
      }
      .days i {
        flex: 1;
        border-radius: 2px;
        background: var(--pu-track);
      }
      .days i.on,
      .days i.off {
        background: var(--pu-neutral);
      }
      .days i.off {
        opacity: 0.45;
      }
      .days i.crit {
        background: var(--pu-crit);
        box-shadow: 0 0 6px color-mix(in srgb, var(--pu-crit) var(--pu-glow-strength), transparent);
      }
      .days i.warn {
        background: var(--pu-warn);
      }
      .more {
        font-size: 13px;
        color: var(--pu-muted);
        margin-top: 4px;
      }
      .foot {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 16px;
        font-size: 12px;
        color: var(--pu-muted);
      }
      .foot b {
        font-weight: 600;
        color: var(--pu-ink);
      }
      .chip {
        display: inline-block;
        padding: 2px 9px;
        border-radius: 999px;
        font-size: 12px;
        font-weight: 600;
        background: color-mix(in srgb, var(--pu-accent) 14%, transparent);
        color: var(--pu-accent);
      }
      .hint {
        font-size: 11px;
        letter-spacing: 0.06em;
        text-transform: uppercase;
        color: var(--pu-muted);
        margin-bottom: 6px;
      }
      .bat {
        grid-template-columns: 1fr auto;
        gap: 4px 12px;
        padding: 6px 0;
      }
      .when {
        font-size: 12px;
        color: var(--pu-muted);
      }
      .when.warn {
        color: var(--pu-warn-text);
        font-weight: 600;
      }
      .bar {
        grid-column: 1 / 3;
        height: 5px;
        border-radius: 3px;
        background: var(--pu-track);
        overflow: hidden;
      }
      .bar span {
        display: block;
        height: 100%;
        border-radius: 3px;
        background: var(--pu-neutral);
      }
      .bar span.warn-fill {
        background: var(--pu-warn);
      }
      .tile .big {
        font-size: 22px;
        margin-top: 12px;
      }
      .ecg {
        display: block;
        width: 100%;
        height: 28px;
        margin-top: 8px;
      }
      .ecg polyline {
        fill: none;
        stroke-width: 2;
        stroke-linejoin: round;
        stroke: var(--pu-accent);
        filter: drop-shadow(0 0 4px color-mix(in srgb, var(--pu-accent) var(--pu-glow-strength), transparent));
      }
      .tile.need .ecg polyline {
        stroke: var(--pu-crit);
      }
    `];
	}
}, Be = class extends K {
	static {
		this.properties = {
			hass: { attribute: !1 },
			_config: { state: !0 }
		};
	}
	constructor() {
		super(), this.label = (e) => {
			let t = Q(this.hass);
			switch (e.name) {
				case "variant": return J(t, "card_variant");
				case "area_id": return J(t, "card_area");
				case "rows": return J(t, "card_rows");
				default: return J(t, "card_watch");
			}
		}, this._config = Z({});
	}
	setConfig(e) {
		this._config = Z(e);
	}
	schema(e) {
		let t = this._config.variant;
		return [
			{
				name: "variant",
				selector: { select: {
					mode: "list",
					options: Y.map((t) => ({
						value: t,
						label: J(e, t === "tile" ? "card_variant_tile" : t === "batteries" ? "card_variant_batteries" : "card_variant_overview")
					}))
				} }
			},
			{
				name: "area_id",
				selector: { area: {} }
			},
			...t === "tile" ? [] : [{
				name: "rows",
				selector: { number: {
					min: 1,
					max: 10,
					mode: "slider"
				} }
			}],
			...t === "overview" ? [{
				name: "show_watch",
				selector: { boolean: {} }
			}] : []
		];
	}
	changed(e) {
		e.stopPropagation();
		let t = Object(e.detail.value), n = {
			type: "custom:pulse-card",
			variant: Reflect.get(t, "variant")
		}, r = Reflect.get(t, "area_id");
		typeof r == "string" && r && (n.area_id = r);
		let i = Reflect.get(t, "rows");
		i !== void 0 && (n.rows = i), Reflect.get(t, "show_watch") === !1 && (n.show_watch = !1), this._config = Z(n), this.dispatchEvent(new CustomEvent("config-changed", {
			detail: { config: n },
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		return this.hass ? F`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${this.schema(Q(this.hass))}
      .computeLabel=${this.label}
      @value-changed=${this.changed}
    ></ha-form>` : L;
	}
};
Ie("pulse-card", ze), Ie("pulse-card-editor", Be), window.customCards = window.customCards ?? [], window.customCards.some((e) => e.type === "pulse-card") || window.customCards.push({
	type: "pulse-card",
	name: "Pulse",
	description: J(navigator.language || "en", "card_desc"),
	preview: !0,
	documentationURL: "https://github.com/SH1FT-W/pulse#dashboard-card"
});
export { ze as PulseCard, Be as PulseCardEditor };
