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
})(e) : e, { is: l, defineProperty: u, getOwnPropertyDescriptor: d, getOwnPropertyNames: f, getOwnPropertySymbols: p, getPrototypeOf: m } = Object, h = globalThis, g = h.trustedTypes, ee = g ? g.emptyScript : "", te = h.reactiveElementPolyfillSupport, _ = (e, t) => e, ne = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? ee : null;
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
}, re = (e, t) => !l(e, t), ie = {
	attribute: !0,
	type: String,
	converter: ne,
	reflect: !1,
	useDefault: !1,
	hasChanged: re
};
Symbol.metadata ??= Symbol("metadata"), h.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var v = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = ie) {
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
		return this.elementProperties.get(e) ?? ie;
	}
	static _$Ei() {
		if (this.hasOwnProperty(_("elementProperties"))) return;
		let e = m(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(_("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(_("properties"))) {
			let e = this.properties, t = [...f(e), ...p(e)];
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
			let i = (n.converter?.toAttribute === void 0 ? ne : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? ne : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? re)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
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
v.elementStyles = [], v.shadowRootOptions = { mode: "open" }, v[_("elementProperties")] = /* @__PURE__ */ new Map(), v[_("finalized")] = /* @__PURE__ */ new Map(), te?.({ ReactiveElement: v }), (h.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var ae = globalThis, oe = (e) => e, y = ae.trustedTypes, se = y ? y.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, ce = "$lit$", b = `lit$${Math.random().toFixed(9).slice(2)}$`, le = "?" + b, ue = `<${le}>`, x = document, de = () => x.createComment(""), fe = (e) => e === null || typeof e != "object" && typeof e != "function", pe = Array.isArray, me = (e) => pe(e) || typeof e?.[Symbol.iterator] == "function", he = "[ 	\n\f\r]", ge = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, _e = /-->/g, ve = />/g, S = RegExp(`>|${he}(?:([^\\s"'>=/]+)(${he}*=${he}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), ye = /'/g, be = /"/g, xe = /^(?:script|style|textarea|title)$/i, Se = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), C = Se(1), w = Se(2), T = Symbol.for("lit-noChange"), E = Symbol.for("lit-nothing"), Ce = /* @__PURE__ */ new WeakMap(), D = x.createTreeWalker(x, 129);
function we(e, t) {
	if (!pe(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return se === void 0 ? t : se.createHTML(t);
}
var Te = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = ge;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === ge ? c[1] === "!--" ? o = _e : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = S) : (xe.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = S) : o = ve : o === S ? c[0] === ">" ? (o = i ?? ge, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? S : c[3] === "\"" ? be : ye) : o === be || o === ye ? o = S : o === _e || o === ve ? o = ge : (o = S, i = void 0);
		let d = o === S && e[t + 1].startsWith("/>") ? " " : "";
		a += o === ge ? n + ue : l >= 0 ? (r.push(s), n.slice(0, l) + ce + n.slice(l) + b + d) : n + b + (l === -2 ? t : d);
	}
	return [we(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, Ee = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = Te(t, n);
		if (this.el = e.createElement(l, r), D.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = D.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(ce)) {
					let t = u[o++], n = i.getAttribute(e).split(b), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Ae : r[1] === "?" ? je : r[1] === "@" ? Me : ke
					}), i.removeAttribute(e);
				} else e.startsWith(b) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (xe.test(i.tagName)) {
					let e = i.textContent.split(b), t = e.length - 1;
					if (t > 0) {
						i.textContent = y ? y.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], de()), D.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], de());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === le) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(b, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += b.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = x.createElement("template");
		return n.innerHTML = e, n;
	}
};
function O(e, t, n = e, r) {
	if (t === T) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = fe(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = O(e, i._$AS(e, t.values), i, r)), t;
}
var De = class {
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
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? x).importNode(t, !0);
		D.currentNode = r;
		let i = D.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new Oe(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Ne(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = D.nextNode(), a++);
		}
		return D.currentNode = x, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, Oe = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = E, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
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
		e = O(this, e, t), fe(e) ? e === E || e == null || e === "" ? (this._$AH !== E && this._$AR(), this._$AH = E) : e !== this._$AH && e !== T && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? me(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== E && fe(this._$AH) ? this._$AA.nextSibling.data = e : this.T(x.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Ee.createElement(we(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new De(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = Ce.get(e.strings);
		return t === void 0 && Ce.set(e.strings, t = new Ee(e)), t;
	}
	k(t) {
		pe(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(de()), this.O(de()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = oe(e).nextSibling;
			oe(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, ke = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = E, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = E;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = O(this, e, t, 0), a = !fe(e) || e !== this._$AH && e !== T, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = O(this, r[n + o], t, o), s === T && (s = this._$AH[o]), a ||= !fe(s) || s !== this._$AH[o], s === E ? e = E : e !== E && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === E ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Ae = class extends ke {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === E ? void 0 : e;
	}
}, je = class extends ke {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== E);
	}
}, Me = class extends ke {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = O(this, e, t, 0) ?? E) === T) return;
		let n = this._$AH, r = e === E && n !== E || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== E && (n === E || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Ne = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		O(this, e);
	}
}, Pe = {
	M: ce,
	P: b,
	A: le,
	C: 1,
	L: Te,
	R: De,
	D: me,
	V: O,
	I: Oe,
	H: ke,
	N: je,
	U: Me,
	B: Ae,
	F: Ne
};
(0, ae.litHtmlPolyfillSupport)?.(Ee, Oe), (ae.litHtmlVersions ??= []).push("3.3.3");
var Fe = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new Oe(t.insertBefore(de(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Ie = globalThis, k = class extends v {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Fe(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return T;
	}
};
k._$litElement$ = !0, k.finalized = !0, Ie.litElementHydrateSupport?.({ LitElement: k }), (0, Ie.litElementPolyfillSupport)?.({ LitElement: k }), (Ie.litElementVersions ??= []).push("4.2.2");
// src/ha.ts
function Le(e, t) {
	return e?.kioskMode !== !0 && (t || e?.dockedSidebar === "always_hidden");
}
function A(e, t, n) {
	let r = n ? {
		message: t,
		action: n,
		duration: 5e3
	} : { message: t };
	e.dispatchEvent(new CustomEvent("hass-notification", {
		detail: r,
		bubbles: !0,
		composed: !0
	}));
}
function Re(e, t = !1) {
	t ? history.replaceState(null, "", e) : history.pushState(null, "", e), window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: t } }));
}
function j(e, t) {
	customElements.get(e) || customElements.define(e, t);
}
function ze(e) {
	return e instanceof Error ? e.message : typeof e == "object" && e && "message" in e ? String(e.message) : String(e);
}
function Be(e) {
	let t = e.target;
	return t instanceof HTMLSelectElement || t instanceof HTMLInputElement ? t.value : "";
}
function M(e) {
	let t = Reflect.get(Object(Reflect.get(e, "detail")), "item"), n = Reflect.get(Object(t), "value");
	return typeof n == "string" ? n : null;
}
var Ve = "pointer", He = !1;
function Ue() {
	He || (He = !0, window.addEventListener("pointerdown", () => Ve = "pointer", !0), window.addEventListener("keydown", () => Ve = "keyboard", !0));
}
function We() {
	let e = document.activeElement;
	for (; e?.shadowRoot?.activeElement;) e = e.shadowRoot.activeElement;
	return e;
}
function Ge() {
	Ve === "pointer" && window.setTimeout(() => {
		let e = We();
		e instanceof HTMLElement && e.blur();
		let t = document.activeElement;
		t instanceof HTMLElement && t.tagName !== "BODY" && t.blur();
	}, 0);
}
// src/strings-de.ts
var Ke = {
	title: "Pulse",
	subtitle: "Merkt, wenn ein Batteriesensor still wird – hört nur zu und kostet keine Batterie.",
	tab_overview: "Übersicht",
	tab_devices: "Geräte",
	tab_notify: "Mitteilungen",
	tab_options: "Einstellungen",
	options_hl1: "{count} Geräte",
	options_hl1_one: "Ein Gerät",
	options_hl2: "hört Pulse zu.",
	options_sub: "Hier legst du fest, was Pulse überwacht und was es zusätzlich mitliest.",
	options_sub_mains: "Davon {mains} am Strom. Hier legst du fest, was Pulse überwacht und was es zusätzlich mitliest.",
	options_watch: "Überwachen",
	close: "Schließen",
	more: "Mehr",
	loading: "Pulse lädt …",
	not_loaded: "Pulse ist noch nicht eingerichtet. Füge die Integration unter Einstellungen → Geräte & Dienste hinzu.",
	status_ok: "Im Takt",
	status_learning: "Lernt",
	status_watch: "Im Blick",
	status_check: "Prüfen",
	status_failed: "Ausgefallen",
	ignored: "Nicht überwacht",
	batteries: "Batterien",
	nothing_due: "Nichts fällig",
	last_change: "Zuletzt gewechselt",
	zigbee: "Zigbee2MQTT",
	zigbee_devices: "Zigbee-Geräte",
	zigbee_sent: "An Zigbee2MQTT geschickt",
	recipients: "Empfänger",
	quiet: "Ruhezeit",
	off: "Aus",
	replaced: "Batterie gewechselt",
	replaced_done: "Wechsel eingetragen",
	later: "Später erinnern",
	later_24: "Morgen erinnern",
	later_168: "In einer Woche erinnern",
	later_720: "In einem Monat erinnern",
	later_done_24: "Pulse erinnert dich morgen",
	later_done_168: "Pulse erinnert dich in einer Woche",
	later_done_720: "Pulse erinnert dich in einem Monat",
	snoozed_until: "Erinnert {when}",
	details: "Details",
	ignore: "Nicht überwacht",
	label_set: "Festgelegt über das Home-Assistant-Label „{label}“.",
	ignore_hint: "Pulse lässt dieses Gerät in Ruhe.",
	ignored_done: "{name} wird nicht mehr überwacht",
	resume: "Wieder überwachen",
	undo: "Rückgängig",
	search: "{count} Geräte durchsuchen",
	search_one: "1 Gerät durchsuchen",
	group_by: "Gruppieren nach {what}",
	group_area: "Bereich",
	group_status: "Status",
	group_none: "Nicht gruppiert",
	col_last: "Zuletzt gemeldet",
	no_area: "Ohne Bereich",
	no_results: "Kein Gerät passt zu „{query}“.",
	battery: "Batterie",
	voltage: "Spannung",
	battery_type: "Typ",
	battery_count: "Anzahl",
	chemistry: "Art",
	chem_nimh: "Akku (NiMH)",
	chem_alkaline: "Alkaline",
	chem_lithium: "Lithium",
	chem_builtin: "Fest eingebauter Akku",
	stat_builtin: "Eingebaut",
	chem_none: "Keine Batterie (USB oder Netzteil)",
	no_battery_note: "Ohne Batterie: läuft über USB oder Netzteil. Pulse achtet weiter darauf, ob es sich meldet, und erwartet keinen Batteriestand.",
	chem_unknown: "Unbekannt",
	type_unknown: "Nicht festgelegt",
	replaced_history: "Batteriewechsel",
	never_replaced: "Noch kein Wechsel eingetragen",
	monitoring: "Überwachung",
	important: "Wichtiges Gerät",
	important_hint: "Strengere Grenzen, ‚Prüfen‘ kommt sofort, Ausfälle auf Wunsch als kritische Mitteilung.",
	partner: "Partnergerät",
	partner_hint: "Lösen meist zusammen aus, z. B. Schloss und Türkontakt. Bleibt eins still, merkt Pulse es früher.",
	partner_gone: "Gerät entfernt",
	partner_none: "Keine",
	open_device: "Geräteseite öffnen",
	just_now: "gerade eben",
	minutes_ago: "vor {n} Min.",
	hours_ago: "vor {n} Std.",
	days_ago: "vor {n} Tagen",
	day_ago: "gestern",
	every_minutes: "alle {n} Min.",
	every_hours: "alle {n} Std.",
	every_days: "alle {n} Tage",
	unknown: "—",
	reachable: "Erreichbar",
	today: "heute",
	recipients_none: "Kein Handy mit der Home-Assistant-App und kein notify-Dienst gefunden.",
	when: "Wann benachrichtigen",
	level_failed: "Ausgefallen",
	level_check: "Prüfen",
	level_battery: "Batterie bald leer",
	level_now: "Sofort",
	level_daily: "Täglich",
	level_off: "Aus",
	times: "Zeiten",
	summary_time: "Tägliche Zusammenfassung",
	quiet_from: "Von",
	quiet_to: "Bis",
	quiet_hint: "Mitteilungen in der Ruhezeit kommen danach. Ausfälle wichtiger Geräte kommen immer durch, außer Pulse ist pausiert.",
	special: "Besonderes",
	critical: "Kritische Mitteilungen",
	critical_hint: "Lecksensoren, Rauchmelder, Schlösser – durchbrechen Lautlos und Fokus",
	arrive: "Erst beim Heimkommen",
	recovered: "Wenn ein Gerät wieder läuft",
	try_it: "Ausprobieren",
	test: "Testmitteilung senden",
	test_done: "Testmitteilung an {count} Handy(s) geschickt",
	test_none: "Kein Empfänger ausgewählt",
	summary_now: "Zusammenfassung jetzt senden",
	summary_sent: "Zusammenfassung geschickt",
	summary_empty: "Gerade gibt es nichts zusammenzufassen",
	show_welcome: "Willkommen zeigen",
	open_integration: "Integration öffnen",
	news_sleepy_title: "Schlafende Geräte gelten nicht mehr als ausgefallen",
	news_sleepy_text: "Ein Sensor, der nur alle paar Stunden aufwacht, wird von manchen Integrationen zwischendurch als nicht verfügbar geführt. Solange er sich in seinem Takt meldet, ist das kein Befund mehr.",
	news_ends_title: "Batterie-Hinweise, die von selbst enden",
	news_ends_text: "„Batteriewert fehlt“ verschwindet, wenn die Batterie-Entität deaktiviert wird. Und nach „Batterie gewechselt“ wartet Pulse nicht mehr auf eine Meldung von Geräten, die nichts zu melden haben.",
	whats_new_title: "Neu in Pulse {version}",
	welcome_rhythm_title: "Kennt jeden Takt",
	welcome_rhythm_text: "Wie oft sich jedes Gerät meldet, hat Pulse schon aus den letzten 10 Tagen gelernt.",
	welcome_listen_title: "Hört nur zu",
	welcome_listen_text: "Pulse fragt nie ein Gerät ab. Das kostet keine Batterie und keinen Funkverkehr.",
	welcome_notify_title: "Sagt rechtzeitig Bescheid",
	welcome_notify_text: "Wichtiges sofort, alles andere einmal am Tag – mit Ruhezeit.",
	welcome_zigbee_title: "Zigbee-Lebenszeichen",
	welcome_zigbee_text: "Zigbee2MQTT hängt dann an jede Nachricht einen Zeitstempel.",
	continue: "Weiter",
	version: "Version {version}",
	today_cap: "Heute",
	yesterday_cap: "Gestern",
	zigbee_hint: "Zeitstempel an jeder Nachricht – ohne Mehrverbrauch.",
	builtin_title: "Eingebaute Lebenszeichen",
	builtin_zha_hint: "ZHA meldet ein Batteriegerät 6 Std. nach seiner letzten Nachricht ab. Bis dahin gilt es als erreichbar. Nichts einzuschalten.",
	builtin_matter_hint: "Matter meldet selbst, ob ein Gerät erreichbar ist. Nichts einzuschalten.",
	zigbee_active: "Aktiv",
	zigbee_requested: "Angefragt",
	zigbee_confirm_title: "Zigbee-Lebenszeichen einschalten?",
	zigbee_confirm_text: "Pulse schaltet in Zigbee2MQTT „last_seen“ und „availability“ ein. Damit erkennt Pulse auch Meldungen ohne neuen Wert und merkt Funkabbrüche schneller.",
	zigbee_confirm_side: "Still gewordene Zigbee-Geräte erscheinen in Home Assistant dann als nicht verfügbar. Batteriegeräte senden dadurch nichts zusätzlich. Zurückstellen kannst du das jederzeit in Zigbee2MQTT unter Einstellungen.",
	zigbee_confirm_go: "Einschalten",
	cancel: "Abbrechen",
	level_unreliable: "Akku – Prozent sagt wenig, Pulse achtet auf den Takt",
	replaced_undone: "Wechsel zurückgenommen",
	filter_clear: "Filter entfernen",
	filter_label: "Nur: {what}",
	whats_new_all: "Alle Neuerungen",
	replaced_now: "Batteriewechsel eintragen",
	battery_none_low: "Keine schwach",
	battery_low_one: "1 schwach",
	battery_low_many: "{count} schwach",
	hero_all: "Alle {count} Geräte",
	hero_some: "{ok} von {total} Geräten",
	hero_some_short: "{ok} von {total}",
	hero_beat: "schlagen im Takt.",
	hero_beat_short: "im Takt.",
	hero_one: "Dein einziges Gerät",
	hero_beat_one: "schlägt im Takt.",
	hero_beat_off: "ist still.",
	hero_learn1: "Pulse",
	hero_learn2: "lernt noch.",
	hero_none1: "Noch keine",
	hero_none2: "Batteriegeräte.",
	sent_silent_for: "{name} ist seit {span} still.",
	sent_silent_since: "{name} ist seit {day} still.",
	sent_battery: "{name} braucht bald eine neue Batterie.",
	sent_battery_low: "{name} braucht eine neue Batterie.",
	sent_unavailable: "{name} ist nicht erreichbar.",
	sent_unavailable_often: "{name} fällt oft aus.",
	sent_partner: "{name} schweigt, obwohl {partner} aktiv ist.",
	sent_other: "{name}: {reason}",
	sent_more: "Und {count} weitere.",
	sent_all_good: "Alle melden sich wie gewohnt.",
	sent_learning: "Pulse lernt gerade, wie oft sich jedes Gerät meldet.",
	span_minutes: "{n} Minuten",
	span_hours: "{n} Stunden",
	span_hour: "1 Stunde",
	span_days: "{n} Tagen",
	span_day: "1 Tag",
	yesterday: "gestern",
	flag_silent: "Seit {span} still",
	flag_gone: "Seit {span} nicht erreichbar",
	group_need: "Braucht dich",
	group_watch: "Im Blick",
	group_rhythm: "Im Takt",
	group_learning: "Lernt noch",
	monitor_head: "{count} Geräte · 7 Tage",
	monitor_head_one: "1 Gerät · 7 Tage",
	day_title: "Dein Tag mit Pulse",
	day_to: "An {names}",
	day_nobody: "Noch kein Empfänger",
	status_battery: "Batterie {level} %",
	new_battery: "Neue Batterie",
	dh_silent: "Still seit {span}.",
	dh_unavailable: "Nicht erreichbar.",
	dh_unavailable_for: "Seit {span} nicht erreichbar.",
	dh_unavailable_often: "Fällt oft aus.",
	dh_partner: "Schweigt, Partner aktiv.",
	dh_battery: "Batterie bei {level} %.",
	dh_learning: "Lernt noch.",
	dh_ok: "Im Takt.",
	dh_ignored: "Nicht überwacht.",
	dh_watch: "Ungewohnt still.",
	detail_every: "Meldet sich sonst {every}. Zuletzt {when}.",
	heartbeat_title: "Herzschlag",
	heartbeat_days: "{days} Tage",
	heartbeat_range: "Zeitraum",
	heartbeat_reach_legend: "Blass = erreichbar, keine Meldung",
	heartbeat_hatch_legend: "Schraffiert = keine Daten",
	times_title: "Meldezeiten",
	times_day: "{day}, Meldungen: {count}",
	times_none: "Keine Meldungen an diesem Tag.",
	times_note: "Meldungen mit weniger als {minutes} Minuten Abstand zählen als eine.",
	times_prev: "Vorheriger Tag",
	times_next: "Nächster Tag",
	heartbeat_legend: "Strich = Meldung · höher = mehrere",
	with_partner: "Mit Partnergerät",
	partner_quiet: "{partner} meldet sich weiter – nur {name} schweigt.",
	partner_both: "Beide melden sich wie gewohnt.",
	stat_changed: "Gewechselt",
	welcome_head1: "Pulse",
	welcome_head2: "hört zu.",
	welcome_lead: "Jedes Batteriegerät hat einen Takt. Pulse kennt ihn – und merkt, wenn er aussetzt.",
	ignored_count: "{count} nicht überwacht",
	show_list: "Liste zeigen",
	device_settings: "Einstellungen",
	no_data_legend: "Keine Daten – Pulse lief nicht",
	stat_rechargeable: "Akku · ungenau",
	set_head: "Pulse meldet sich um {time}.",
	set_quiet: "Ruhe {start}–{end}.",
	set_no_quiet: "Ohne Ruhezeit.",
	set_failed: "Ausgefallene Geräte",
	set_check: "„Prüfen“",
	set_battery: "Batterien",
	set_group: "{names} {level}",
	set_level_now: "sofort",
	set_level_daily: "in der Zusammenfassung",
	set_level_off: "nie",
	unit_volt: "{value} V",
	unit_millivolt: "{value} mV",
	unit_percent: "{value} %",
	battery_flag_low: "Schwach",
	battery_flag_ok: "OK",
	battery_count_type: "{count} × {type}",
	hour_label: "{h}:00",
	filter_empty: "Kein Gerät in diesem Filter.",
	heartbeat_aria: "{count} Meldungen in {days} Tagen",
	replaced_undo_failed: "Wechsel ließ sich nicht zurücknehmen",
	more_for: "Mehr zu {name}",
	z2m_base: "Zigbee2MQTT-Thema",
	z2m_base_hint: "Basisthema in MQTT, Standard ist zigbee2mqtt. Nur ändern, wenn dein Zigbee2MQTT ein anderes nutzt.",
	z2m_base_invalid: "Ungültiges Thema: nicht leer, ohne # und +, ohne Schrägstrich am Anfang oder Ende.",
	on: "An",
	advanced: "Basis-Thema",
	snooze_cancel: "Erinnerung aufheben",
	snooze_cancelled: "Erinnerung aufgehoben",
	read_only: "Ändern können nur Admins.",
	levels_hint: "Ausgefallen: viel länger still als sonst oder nicht erreichbar. Prüfen: auffällig still oder Batterie unter 10 %. „Im Blick“ bleibt im Panel.",
	recipients_hint: "Neue Handys kommen automatisch dazu, bis du hier etwas änderst. Andere Dienste wie Telegram, Mail oder Gruppen bekommen erst Mitteilungen, wenn du sie einschaltest.",
	recovered_hint: "Auch erkannte Batteriewechsel.",
	arrive_hint: "Mitteilungen warten, bis jemand der Gewählten zu Hause ist. Gilt für alle Empfänger.",
	persons_none: "Keine Person in Home Assistant gefunden.",
	learning_hint: "Lernt noch: braucht etwa 7 Meldungen, um den Takt zu kennen. Geräte, die nur bei Aktionen melden, brauchen länger.",
	learning_one: "Ein Gerät lernt Pulse noch kennen.",
	learning_many: "{count} Geräte lernt Pulse noch kennen.",
	pill_learning: "Lernt noch",
	pill_waiting: "Wartet",
	status_waiting: "Wartet",
	dh_waiting: "Wartet auf die erste Meldung.",
	sent_waiting: "{name} wartet auf die erste Meldung nach dem Batteriewechsel.",
	day_line_summary: "{time} Zusammenfassung",
	day_line_quiet: "Ruhe {start} bis {end}",
	day_line_no_quiet: "Ohne Ruhezeit",
	hero_need1: "{count} Geräte",
	hero_need1_one: "Ein Gerät",
	hero_need: "brauchen dich.",
	hero_need_one: "braucht dich.",
	hero_sub: "{ok} von {total} im Takt.",
	sent_strays_since: "{name} meldet sich seit {day} kaum noch, zuletzt {last}.",
	sent_strays_for: "{name} meldet sich seit {span} kaum noch, zuletzt {last}.",
	sent_startup: "{name} hat sich seit dem Neustart noch nicht gemeldet.",
	sent_pause: "{name} hat sich seit der Pause noch nicht gemeldet.",
	sent_radio_only: "{name} funkt, schickt aber keine Werte.",
	sent_battery_missing: "{name} meldet keinen Batteriestand mehr.",
	flag_strays: "Seit {span} kaum noch",
	status_cloud: "Cloud still",
	dh_strays: "Seit {span} kaum noch.",
	dh_cloud: "Cloud antwortet nicht.",
	dh_startup: "Seit dem Neustart noch keine Meldung.",
	dh_pause: "Seit der Pause noch keine Meldung.",
	dh_radio_only: "Funkt ohne Werte.",
	dh_battery_missing: "Batteriestand fehlt.",
	forecast_too_short: "Für eine Vorhersage noch zu kurz beobachtet",
	forecast_flat: "Prozent ändert sich kaum – noch keine Vorhersage",
	forecast_coarse: "Meldet nur grobe Stufen – keine Vorhersage",
	forecast_untrusted: "Akku-Prozent sagt zu wenig – keine Vorhersage",
	forecast_noisy: "Werte schwanken zu stark – keine Vorhersage",
	forecast_days: "Hält nur noch wenige Tage",
	forecast_weeks: "Hält noch ca. {lo}–{hi} Wochen",
	forecast_months: "Hält noch ca. {lo}–{hi} Monate",
	forecast_years: "Hält noch ca. {lo}–{hi} Jahre",
	due_line: "In den nächsten 8 Wochen fällig: {items}",
	battery_due_many: "{count} bald fällig",
	battery_due_one: "1 bald fällig",
	cloud_outage_one: "{name}-Cloud antwortet nicht – 1 Gerät betroffen",
	cloud_outage_many: "{name}-Cloud antwortet nicht – {count} Geräte betroffen",
	cloud_device: "Cloud-Gerät",
	important_badge: "Wichtig",
	mark_important: "Als wichtig markieren",
	unmark_important: "Nicht mehr wichtig",
	important_devices: "Wichtige Geräte",
	important_unreachable: "Wichtiges Gerät nicht erreichbar",
	after_minutes: "nach {n} Min.",
	often_calm: "Oft nicht erreichbar endet",
	often_calm_after: "nach {n} Std. stabil",
	often_calm_week: "nach 7 Tagen",
	filter_important: "Wichtig",
	filter_battery: "Batterie",
	ignore_action: "Nicht mehr überwachen",
	no_devices: "Noch keine Batteriegeräte gefunden.",
	connection_lost: "Verbindung unterbrochen – Pulse zeigt den letzten Stand und verbindet sich neu.",
	heartbeat_failed: "Der Herzschlag ließ sich nicht laden.",
	reload: "Neu laden",
	search_label: "Geräte durchsuchen",
	health_title: "Funk-Zähler",
	health_hint: "Erkennt Geräte, die funken, aber keine Werte mehr schicken.",
	health_confirm_title: "Funk-Zähler einschalten?",
	health_confirm_text: "Pulse schaltet in Zigbee2MQTT die Health-Prüfung ein. Zigbee2MQTT zählt dann mit, wie oft jedes Gerät funkt – so erkennt Pulse Geräte, die zwar noch funken, aber keine Werte mehr schicken.",
	health_confirm_side: "Batteriegeräte senden dadurch nichts zusätzlich. Zurückstellen kannst du das jederzeit in Zigbee2MQTT unter Einstellungen.",
	partner_suggest: "Vorschlag: {name}",
	partner_suggest_why: "oft gemeinsam aktiv",
	partner_accept: "Übernehmen",
	partner_dismiss: "Verwerfen",
	new_forecast_title: "Batterie-Vorhersage",
	new_forecast_text: "Im Gerät steht, wie lange die Batterie ungefähr noch hält. Die Übersicht zeigt, welche Batterien in den nächsten Wochen fällig sind.",
	new_hero_title: "Probleme zuerst",
	new_hero_text: "Braucht ein Gerät dich, steht das jetzt groß oben. Wichtige Geräte tragen einen Stern.",
	new_radio_title: "Funkt ohne Werte",
	new_radio_text: "Mit dem Funk-Zähler von Zigbee2MQTT merkt Pulse, wenn ein Gerät noch funkt, aber nichts mehr misst.",
	new_cloud_title: "Ruhig bei Cloud-Ausfällen",
	new_cloud_text: "Antwortet eine Cloud nicht, gibt es einen Sammelhinweis statt vieler Alarme. Dazu schlägt Pulse passende Partnergeräte vor.",
	new_calver_title: "Neue Versionsnummern",
	new_calver_text: "Ab jetzt lesen sich Versionen als Jahr.Monat.Release: 26.10.4 ist das vierte Release im Oktober 2026. Der Sprung von 1.1.0 ist gewollt – Updates werden wie gewohnt erkannt.",
	due_untyped: "Typ offen: {names}",
	beta: "Beta",
	mains_beta: "Netzgeräte überwachen",
	mains_beta_hint: "Auch Geräte am Strom: Lampen, Steckdosen, Rollläden, Thermostate … aus jeder Integration. Pulse meldet, wenn eines nicht mehr erreichbar ist oder trotz sonst regelmäßiger Meldungen still wird. Geräte, die oft von selbst weg sind (Standby, ausgeschaltet), lernt es und bleibt dann ruhig.",
	mains_devices: "Netzgeräte",
	filter_mains: "Netzgeräte",
	mains_chip: "Netzstrom",
	mains_note: "Hängt am Strom, keine Batterie. Pulse achtet darauf, ob es erreichbar ist und, wenn es sich regelmäßig meldet, ob es still wird.",
	texts: "Texte",
	texts_hint: "Eigene Titel und Texte für Mitteilungen zu einem Gerät. Zusammenfassungen bleiben, wie sie sind.",
	tpl_failed: "Ausgefallen",
	tpl_check: "Prüfen",
	tpl_battery: "Batterie",
	tpl_recovered: "Läuft wieder",
	tpl_default: "Standard",
	tpl_custom: "Eigener Text",
	tpl_title_field: "Titel",
	tpl_message_field: "Text",
	tpl_vars: "Platzhalter",
	tpl_vars_hint: "Tippen fügt ein. {area} bleibt leer, wenn der Raum schon im Namen steht; leere Werte verschwinden samt „ · “.",
	tpl_preview: "Vorschau",
	tpl_reset: "Standard verwenden",
	tpl_save: "Sichern",
	new_unreachable_title: "Wichtige Geräte schneller",
	new_unreachable_text: "Wie lange ein wichtiges Gerät nicht erreichbar sein darf, bis Pulse „Prüfen“ meldet, stellst du unter Einstellungen › Besonderes ein: 2, 5, 10 oder 20 Minuten.",
	new_often_title: "Wird schlechter? Pulse merkt es",
	new_often_text: "Fällt ein Gerät am Strom plötzlich viel öfter aus als in der Woche davor, gilt das nicht mehr als Gewohnheit: Pulse zeigt „Fällt oft aus“ und meldet einen Ausfall wieder nach zwei Stunden.",
	new_rename_title: "Umbenennen ist kein Lebenszeichen mehr",
	new_rename_text: "Benennst du ein Gerät um oder änderst Name, Symbol, Bereich, Einheit oder ID einer Entität, zählt das nicht mehr als Meldung. Ein seit Tagen stiller Sensor bleibt still, auch nach einem Neustart.",
	new_snooze_title: "Länger erinnern",
	new_snooze_text: "„Später erinnern“ bietet jetzt morgen, in einer Woche oder in einem Monat an. In der Mitteilung gibt es dafür zusätzlich „In einer Woche erinnern“.",
	new_local_title: "Mehr Geräte von selbst",
	new_local_text: "Sprachassistenten mit ESPHome wie der Home Assistant Voice PE und SMLIGHT-Koordinatoren werden jetzt von selbst überwacht. Ein Koordinator im WLAN gilt nicht mehr als weg, nur weil sein Ethernet aus ist.",
	new_mains_title: "Netzgeräte sind jetzt dabei",
	new_mains_text: "Pulse achtet jetzt auch auf Lampen, Steckdosen und Schalter am Strom, aus jeder Integration. Geräte, die oft aus sind, lernt es kennen. Abschalten unter Einstellungen.",
	new_layout_title: "Übersichtlicher",
	new_layout_text: "Räume heben sich in den Listen klar ab, und „Einstellungen“ hat einen eigenen Reiter: Netzgeräte und Zigbee2MQTT stehen jetzt dort, „Mitteilungen“ ist nur noch für Mitteilungen.",
	new_texts_title: "Deine eigenen Worte",
	new_texts_text: "Titel und Text jeder Mitteilung lassen sich anpassen, mit Platzhaltern und Vorschau.",
	new_labels_title: "Labels statt Klicks",
	new_labels_text: "Das HA-Label pulse_important oder pulse_ignore an einem Gerät reicht. Mitteilungen nennen jetzt den Raum.",
	new_languages_title: "Acht Sprachen",
	new_languages_text: "Pulse spricht jetzt auch Italienisch, Polnisch und Portugiesisch, dazu Deutsch, Englisch, Französisch, Spanisch und Niederländisch.",
	manual_title: "Von Hand hinzugefügt",
	manual_add: "Gerät hinzufügen",
	manual_hint: "Kameras, Lautsprecher, Saugroboter oder jedes andere Gerät, das Pulse nicht von selbst überwacht. Pulse meldet, wenn eines nicht mehr erreichbar ist; ob es gerade spielt, wartet oder aus ist, zählt nicht. Geht auch, wenn „Netzgeräte überwachen“ aus ist.",
	manual_remove: "{name} entfernen",
	manual_added: "{name} wird jetzt überwacht.",
	manual_removed: "{name} wird nicht mehr überwacht.",
	manual_search: "Name, Raum oder Integration suchen",
	manual_none: "Pulse überwacht schon jedes Gerät, das es könnte.",
	manual_no_match: "Kein Gerät passt.",
	manual_loading: "Geräte werden geladen …",
	manual_chip: "Von Hand hinzugefügt",
	manual_note: "Von Hand hinzugefügt. Pulse achtet darauf, ob es erreichbar ist und, wenn es sich regelmäßig meldet, ob es still wird.",
	battery_entity: "Batteriesensor",
	battery_entity_none: "Keiner",
	battery_entity_gone: "{name} (nicht mehr da)",
	battery_entity_hint: "Optional: ein Sensor des Geräts, der seine Batterie meldet (Spannung oder Prozent). Er wird nur angezeigt und beeinflusst nichts: kein Batteriestatus, keine Erkennung von Batteriewechseln.",
	new_manual_title: "Jedes Gerät hinzufügen",
	new_manual_text: "Kameras, Echo-Lautsprecher, Saugroboter oder beliebige Netzgeräte: unter Einstellungen hinzufügen, dann meldet Pulse, wenn eines nicht mehr erreichbar ist.",
	batch_title_replaced: "Batteriewechsel eintragen",
	batch_title_battery: "Batterie für mehrere Geräte",
	batch_day: "Gewechselt am",
	batch_day_hint: "Den Tag wählen, an dem die Batterien wirklich gewechselt wurden. Meldungen seitdem zählen für die neuen Batterien.",
	batch_keep: "Nicht ändern",
	batch_settings_hint: "Nur was du hier änderst, wird übernommen; alles andere bleibt bei jedem Gerät, wie es ist.",
	batch_devices: "Geräte · {count} gewählt",
	batch_search: "Name, Modell oder Raum suchen",
	batch_all_model: "Alle {model} (+{count})",
	batch_none: "Noch keine Batteriegeräte.",
	batch_next: "Weiter ({count})",
	batch_back: "Zurück",
	batch_confirm_today: "Neue Batterien heute in:",
	batch_confirm_day: "Neue Batterien am {day} in:",
	batch_go_replaced: "Für {count} eintragen",
	batch_go_battery: "Für {count} übernehmen",
	batch_done_replaced: "Batteriewechsel für {count} Geräte eingetragen",
	batch_done_battery: "Batterie für {count} Geräte übernommen",
	batch_menu: "Mehrere",
	batch_menu_replaced: "Batterierunde eintragen…",
	batch_menu_battery: "Batterie für mehrere festlegen…",
	replaced_earlier: "An einem früheren Tag gewechselt…",
	group_snoozed: "Verschoben",
	group_off: "Bewusst aus",
	status_powered_off: "Ausgeschaltet",
	status_season_off: "Saisonpause",
	season_off: "Saisonpause",
	season_off_hint: "Still, solange es weggeräumt ist. Pulse wacht wieder, sobald es sich meldet.",
	season_off_done: "In der Saisonpause",
	season_on_done: "Wird wieder überwacht",
	power_switch: "Strom über",
	power_switch_hint: "Ist dieser Schalter aus, fehlt das Gerät nicht",
	power_switch_none: "Keiner",
	power_switch_intro: "Der Zwischenstecker oder Wandschalter, an dem das Gerät hängt. Solange er aus ist, erwartet Pulse nichts vom Gerät, und die Aus-Zeit zählt nicht zu seinem Takt.",
	power_switch_remove: "Kein Schalter",
	power_switch_done: "Schalter verknüpft",
	power_switch_removed: "Schalter entfernt",
	labels_title: "Labels",
	labels_hint: "Ignorieren: nie überwacht, wie pulse_ignore. Saisonal: still, solange weggeräumt; meldet es sich wieder, überwacht Pulse es, und geht es wieder weg, bestätigst du „Saisonpause“.",
	labels_none: "Labels in Home Assistant anlegen (Einstellungen, Bereiche, Labels und Zonen) und Geräten geben; dann hier wählen, was sie für Pulse bedeuten.",
	label_normal: "Normal",
	label_ignore: "Ignorieren",
	label_seasonal: "Saisonal",
	notes_import: "Aus Battery Notes ergänzen",
	notes_import_hint: "Typ, Anzahl und letzter Wechsel für {count} Geräte, nur wo Pulse noch nichts weiß",
	notes_overwrite: "Alles aus Battery Notes übernehmen",
	notes_overwrite_hint: "Ersetzt auch Typen und Anzahlen, die in Pulse schon gesetzt sind",
	notes_follow: "Batteriewechsel übernehmen",
	notes_follow_hint: "Ein in Battery Notes eingetragener Wechsel landet auch in Pulse",
	notes_done: "Battery Notes: {types} Typen, {changes} Wechsel übernommen",
	news_times_title: "Der Herzschlag im Detail",
	news_times_text: "Tippe im Herzschlag-Kalender eines Geräts auf einen Tag und sieh, wann es sich gemeldet hat, oder schau 14 statt 7 Tage zurück. Blasse Striche zeigen, wann es erreichbar war, aber nichts zu melden hatte.",
	news_facets_title: "Batterietyp, Modell und Hersteller",
	news_facets_text: "Die Geräteliste nach Batterietyp, Modell und mehr gruppieren, sortieren und filtern, alles kombinierbar. Auch die Suche findet Batterietypen.",
	news_rhythmbar_title: "Der Rhythmus-Balken im Detail",
	news_rhythmbar_text: "Ein Gerät zeigt jetzt über dem Sieben-Tage-Kalender den farbigen Balken aus der Liste, in denselben Farben.",
	news_batch_title: "Batterien für mehrere Geräte",
	news_batch_text: "Unter Geräte, Batterien: eine ganze Batterierunde mit echtem Datum eintragen oder Typ und Anzahl für alle gleichen Geräte auf einmal festlegen.",
	news_off_title: "Bewusst aus",
	news_off_text: "Den Zwischenstecker eines Geräts verknüpfen oder ihm ein Saison-Label geben: solange es aus ist, bleibt Pulse still und lässt die Zeit aus seinem Takt.",
	news_later_title: "Verschobenes bleibt beiseite",
	news_later_text: "Ein verschobenes Problem zählt nicht mehr als „braucht dich“. Es wartet in einem eigenen Abschnitt, bis die Erinnerung fällig ist.",
	news_notes_title: "Arbeitet mit Battery Notes",
	news_notes_text: "Batterietypen, Anzahl und letzten Wechsel aus Battery Notes übernehmen; dort eingetragene Wechsel landen auch in Pulse.",
	news_card_title: "Eine Karte fürs Dashboard",
	news_card_text: "Pulse auf jedem Dashboard: als Kachel, als Übersicht der Geräte, die dich brauchen, oder als Batterie-Einkaufszettel.",
	pause_1h: "1 Stunde pausieren",
	pause_4h: "4 Stunden pausieren",
	pause_open_menu: "Pausieren, bis ich fortsetze",
	pause_resume: "Pulse fortsetzen",
	pause_done: "Pulse ist pausiert",
	pause_resumed: "Pulse hört wieder zu",
	pause_until: "Pausiert bis {when}",
	pause_open: "Pausiert, bis du fortsetzt",
	pause_text: "Keine Mitteilungen, auch keine kritischen, und die Zeit zählt nicht als Stille. Zurückgehaltenes kommt danach, außer das Gerät läuft wieder.",
	news_pause_title: "Pause für Wartungsarbeiten",
	news_pause_text: "Zigbee-Netz neu aufbauen oder Router umziehen? Pulse im ⋮-Menü oder mit pulse.pause pausieren: keine Mitteilungen, und die Zeit zählt nicht als Stille.",
	stock: "Batterievorrat",
	stock_intro: "Trag ein, wie viele Ersatzbatterien du hast. Pulse zieht sie bei jedem Batteriewechsel ab und sagt Bescheid, wenn du nachkaufen solltest. Akkus zählen nicht mit.",
	stock_none: "Nicht gezählt",
	stock_tap: "Antippen, um den Vorrat einzutragen",
	stock_ok: "Vorrat reicht",
	stock_buy: "Nachkaufen",
	stock_spare: "{count} auf Vorrat",
	stock_count: "Zählen",
	stock_stop: "Nicht mehr zählen",
	stock_reserve: "Reserve",
	stock_reserve_hint: "So viele sollen nach den Wechseln der nächsten 8 Wochen übrig sein",
	stock_info: "{installed} in Geräten · {need} in 8 Wochen gebraucht",
	stock_devices: "Geräte mit {type} anzeigen",
	stock_batteries_one: "1 Batterie",
	stock_batteries: "{count} Batterien",
	stock_to_buy: "{count} kaufen",
	stock_other: "Anderer Typ",
	stock_add: "Hinzufügen",
	stock_fewer: "Weniger",
	stock_more: "Mehr",
	change_title: "Batteriewechsel",
	change_delete: "Diesen Eintrag löschen",
	change_delete_confirm: "Den Batteriewechsel vom {day} bei {name} löschen? Alle anderen Einträge bleiben, wie sie sind.",
	change_delete_go: "Löschen",
	change_removed: "Eintrag gelöscht",
	change_moved: "Datum korrigiert",
	change_gone: "Diesen Eintrag gibt es nicht mehr",
	changes_all: "Alle {count} zeigen",
	changes_hint: "Tipp einen Eintrag an, um sein Datum zu korrigieren oder ihn zu löschen.",
	news_builtin_title: "Lebenszeichen, die schon da sind",
	news_builtin_text: "Die Einstellungen zeigen jetzt, für wie viele Geräte ZHA und Matter selbst bürgen. So siehst du, dass es dort nichts einzuschalten gibt.",
	news_batterylabel_title: "Die Batterie steht in der Mitteilung",
	news_batterylabel_text: "Batterie-Mitteilungen nennen jetzt die Batterie, zum Beispiel „Bad · 2× AAA · Batterie bei 8 %“. {battery} geht auch in eigenen Texten.",
	news_zhaevents_title: "Lecksensoren an ZHA bleiben ruhig",
	news_zhaevents_text: "Batteriegeräte an ZHA, die nur bei Ereignissen melden, gelten nicht mehr als ausgefallen, solange ZHA sie noch hört.",
	news_often_title: "Eine schlechte Nacht ist kein Dauerzustand",
	news_often_text: "War ein Gerät eine Nacht lang immer wieder weg, stand „Oft nicht erreichbar“ eine Woche lang da. Jetzt endet es, sobald das Gerät wieder stabil läuft, standardmäßig nach 24 Stunden. Einstellbar unter Mitteilungen, Besonderes.",
	news_reachable_title: "Erreichbar heißt nicht still",
	news_reachable_text: "Ein Gerät, das nur selten etwas meldet, sah auf der Geräteseite wie tot aus, zum Beispiel ein Tado-Ventil. Die Leiste zeigt jetzt in blassem Violett, wann es erreichbar war. Hohe Striche sind weiterhin nur echte Meldungen.",
	news_changes_title: "Batteriewechsel korrigieren oder löschen",
	news_changes_text: "Einen Wechsel am falschen Tag oder nur zum Testen eingetragen? Tipp im Gerätedetail unter Batteriewechsel einen Eintrag an, um sein Datum zu korrigieren oder ihn zu löschen. Alle anderen Einträge bleiben, wie sie sind.",
	news_nobattery_title: "Geräte ohne Batterie",
	news_nobattery_text: "Eine Sirene oder ein Sensor am USB-Netzteil statt mit Batterien: stell die Art der Batterie auf „Keine Batterie (USB oder Netzteil)“. Pulse überwacht das Gerät weiter und erwartet keinen Batteriestand mehr.",
	news_recharge_title: "Akkus zählen nicht zum Vorrat",
	news_recharge_text: "Akkus werden geladen, nicht gekauft. Darum zählen sie nicht mehr zu Batterievorrat und Einkaufsliste. Nutzt du in IKEA PARASOLL, BADRING oder VALLHORN Einwegbatterien, stell die Art auf Alkaline. Neu: die Art „Fest eingebauter Akku“, und ein Tipp auf die Anzahl zeigt, in welchen Geräten ein Batterietyp steckt.",
	news_stock_title: "Batterievorrat",
	news_stock_text: "Trag deine Ersatzbatterien unter Übersicht > Batterievorrat ein. Pulse zieht bei jedem Wechsel ab, der Einkaufszettel zeigt nur noch, was fehlt, und du hörst, wenn ein Typ knapp wird.",
	stock_add_type: "Typ hinzufügen",
	stock_pick: "Wählen",
	stock_other_type: "Anderer …",
	sort_by: "Sortieren: {what}",
	sort_name: "Name",
	sort_status: "Zustand",
	sort_battery: "Batteriestand",
	sort_last: "Zuletzt gemeldet",
	filter_menu: "Filter",
	batch_menu_flags: "Mehrere markieren oder ignorieren",
	batch_title_flags: "Mehrere Geräte",
	batch_important: "Wichtig",
	batch_watch: "Im Blick",
	batch_flags_hint: "Geräte mit einem Pulse-Label in Home Assistant fehlen hier: Für sie entscheidet das Label.",
	batch_go_flags: "{count} Geräte ändern",
	batch_done_flags: "{count} Geräte geändert",
	mass_outage_title: "{count} Geräte von {integration} gleichzeitig still",
	mass_outage_text: "Vermutlich liegt es nicht an den Geräten, sondern an dem, was sie verbindet: Bridge, Koordinator oder Hub. Prüf das zuerst.",
	why_title: "Warum dieser Zustand?",
	why_listens: "Pulse hört auf {count} Werte dieses Geräts. Jede echte Meldung zählt als Lebenszeichen.",
	why_listens_one: "Pulse hört auf einen Wert dieses Geräts. Jede echte Meldung zählt als Lebenszeichen.",
	why_exact: "Zigbee2MQTT stempelt jede Nachricht, darum zählen auch Meldungen ohne neuen Wert.",
	why_via_yes: "{via} sagt, ob es erreichbar ist. Gerade ist es das.",
	why_via_no: "{via} sagt, ob es erreichbar ist. Gerade ist es das nicht.",
	why_cloud: "Cloud-Gerät: Die Cloud fragt es ab, darum zählen nur echte Wertänderungen, nicht die Abrufe.",
	why_silence_reachable: "Stille zählt nicht, solange es erreichbar ist: Es hat vielleicht einfach nichts zu melden.",
	why_silence_mains: "Netzgerät: Nur „nicht verfügbar“ zählt als weg, Stille nicht.",
	why_silence_rhythm: "Es meldet sich meist {every}. Stille zählt, sobald sie deutlich länger dauert.",
	why_learning: "Pulse lernt noch, wie oft es sich meldet. Bis dahin zählt nur lange Stille.",
	why_seasonal: "Saisongerät: Wird es still, fragt Pulse, ob es in der Saisonpause ist.",
	cloud_switch: "Cloud-Gerät",
	cloud_switch_hint: "Nur Wertänderungen zählen als Lebenszeichen, nicht die Abrufe der Cloud. Bei bekannten Cloud-Integrationen setzt Pulse das selbst.",
	pause_date_menu: "Pausieren bis zu einem Datum …",
	pause_date_title: "Pausieren bis zu einem Datum",
	pause_date_label: "Wieder aufpassen am",
	pause_date_hint: "Keine Mitteilungen, bis dieser Tag beginnt, höchstens 30 Tage. Zurückgehaltenes kommt dann. Nach einer Pause ab einem Tag bekommst du einen Hinweis, dass Pulse wieder aufpasst.",
	pause_date_go: "Pausieren",
	seasonal_areas_title: "Saisonbereiche",
	seasonal_areas_hint: "Jedes Gerät in einem Saisonbereich gilt als Saisongerät, wie mit einem Saison-Label: Wird es still, fragt Pulse, ob es in der Saisonpause ist.",
	seasonal_areas_none: "In Home Assistant gibt es noch keine Bereiche.",
	weekly_summary: "Wochenüberblick",
	weekly_summary_hint: "Einmal pro Woche zur Uhrzeit der Tageszusammenfassung: wie viele Geräte im Takt sind, welche dich brauchen, Batteriewechsel und was bald fällig ist. Nicht, solange Pulse pausiert.",
	weekly_day: "Tag",
	news_listtools_title: "Filtern, sortieren, mehrere ändern",
	news_listtools_text: "Die Geräteliste filtert nach Zustand, Wichtigkeit oder Batterie und sortiert nach Name, Zustand, Batteriestand oder letzter Meldung. Mehrere Geräte auf einmal als wichtig markieren oder ignorieren.",
	news_holiday_title: "Ferienhaus und Winterpause",
	news_holiday_text: "Pausieren bis zu einem Datum, mit Hinweis, wenn Pulse wieder aufpasst, und wöchentlicher Erinnerung bei einer Pause ohne Ende. Ganze Bereiche können Saisonbereiche sein, und ein Wochenüberblick kann als Mitteilung kommen.",
	news_why_title: "Warum dieser Zustand?",
	news_why_text: "Das Gerätedetail erklärt, worauf Pulse hört und wer für das Gerät bürgt. Cloud-Geräte lassen sich von Hand festlegen, Ring- und Eufy-Akkus gelten als eingebaut, und die Übersicht weist darauf hin, wenn viele Geräte einer Bridge gleichzeitig still werden.",
	group_type: "Batterietyp",
	group_model: "Gerätemodell",
	sort_type: "Batterietyp",
	sort_model: "Gerätemodell",
	sort_area: "Bereich",
	facet_maker: "Hersteller",
	facet_status: "Anzeigen",
	facet_any: "Alle",
	type_missing: "Batterietyp nicht festgelegt",
	maker_missing: "Hersteller unbekannt",
	model_missing: "Modell unbekannt",
	filter_title: "Geräte filtern",
	filter_hint: "Die Filter lassen sich kombinieren. Jeder bietet nur an, was die anderen übrig lassen.",
	filter_reset: "Alle Filter entfernen",
	filter_reset_short: "Zurücksetzen",
	filter_show: "{count} Geräte anzeigen",
	filter_show_one: "1 Gerät anzeigen",
	filter_count: "{count} von {total} Geräten",
	collapse_all: "Alle einklappen",
	expand_all: "Alle ausklappen",
	picker_search: "Liste durchsuchen",
	picker_none: "Nichts passt zu „{query}“."
}, qe = {
	title: "Pulse",
	subtitle: "Notices when a battery sensor goes quiet – it only listens and costs no battery.",
	tab_overview: "Overview",
	tab_devices: "Devices",
	tab_notify: "Notifications",
	tab_options: "Settings",
	options_hl1: "{count} devices",
	options_hl1_one: "One device",
	options_hl2: "Pulse is listening.",
	options_sub: "Choose what Pulse watches and what it reads in addition.",
	options_sub_mains: "{mains} of them on the mains. Choose what Pulse watches and what it reads in addition.",
	options_watch: "Watch",
	close: "Close",
	more: "More",
	loading: "Loading Pulse …",
	not_loaded: "Pulse is not set up yet. Add the integration under Settings → Devices & services.",
	status_ok: "In rhythm",
	status_learning: "Learning",
	status_watch: "Watching",
	status_check: "Check",
	status_failed: "Failed",
	ignored: "Not monitored",
	batteries: "Batteries",
	nothing_due: "Nothing due",
	last_change: "Last change",
	zigbee: "Zigbee2MQTT",
	zigbee_hint: "Timestamp on every message – no extra battery use.",
	zigbee_devices: "Zigbee devices",
	zigbee_sent: "Sent to Zigbee2MQTT",
	recipients: "Recipients",
	quiet: "Quiet hours",
	off: "Off",
	replaced: "Battery replaced",
	replaced_done: "Change recorded",
	later: "Remind later",
	later_24: "Remind tomorrow",
	later_168: "Remind in a week",
	later_720: "Remind in a month",
	later_done_24: "Pulse will remind you tomorrow",
	later_done_168: "Pulse will remind you in a week",
	later_done_720: "Pulse will remind you in a month",
	snoozed_until: "Reminds {when}",
	details: "Details",
	ignore: "Not monitored",
	label_set: "Set by the Home Assistant label “{label}”.",
	ignore_hint: "Pulse leaves this device alone.",
	ignored_done: "{name} is no longer monitored",
	resume: "Monitor again",
	undo: "Undo",
	search: "Search {count} devices",
	search_one: "Search 1 device",
	group_by: "Group by {what}",
	group_area: "area",
	group_status: "status",
	group_none: "No grouping",
	col_last: "Last report",
	no_area: "No area",
	no_results: "No device matches “{query}”.",
	battery: "Battery",
	voltage: "Voltage",
	battery_type: "Type",
	battery_count: "Count",
	chemistry: "Kind",
	chem_nimh: "Rechargeable (NiMH)",
	chem_alkaline: "Alkaline",
	chem_lithium: "Lithium",
	chem_builtin: "Built-in rechargeable",
	stat_builtin: "Built in",
	chem_none: "No battery (USB or mains)",
	no_battery_note: "No battery in it: it runs on USB or a wall adapter. Pulse keeps watching whether it reports and expects no battery level.",
	chem_unknown: "Unknown",
	type_unknown: "Not set",
	replaced_history: "Battery changes",
	never_replaced: "No change recorded yet",
	monitoring: "Monitoring",
	important: "Important device",
	important_hint: "Stricter limits, “Check” arrives right away, failures as critical alerts if you like.",
	partner: "Partner device",
	partner_hint: "Usually trigger together, e.g. lock and door contact. If one goes quiet, Pulse notices sooner.",
	partner_gone: "Device removed",
	partner_none: "None",
	open_device: "Open device page",
	just_now: "just now",
	minutes_ago: "{n} min ago",
	hours_ago: "{n} h ago",
	days_ago: "{n} days ago",
	day_ago: "yesterday",
	every_minutes: "every {n} min",
	every_hours: "every {n} h",
	every_days: "every {n} days",
	unknown: "—",
	reachable: "Reachable",
	today: "today",
	recipients_none: "No phone with the Home Assistant app and no notify service found.",
	when: "When to notify",
	level_failed: "Failed",
	level_check: "Check",
	level_battery: "Battery running low",
	level_now: "Right away",
	level_daily: "Daily",
	level_off: "Off",
	times: "Times",
	summary_time: "Daily summary",
	quiet_from: "From",
	quiet_to: "Until",
	quiet_hint: "Notifications during quiet hours arrive afterwards. Failures of important devices always get through, unless Pulse is paused.",
	special: "Special cases",
	critical: "Critical alerts",
	critical_hint: "Leak sensors, smoke detectors, locks – break through silent mode and focus",
	arrive: "Only when someone is home",
	recovered: "When a device is back",
	try_it: "Try it",
	test: "Send test notification",
	test_done: "Test sent to {count} phone(s)",
	test_none: "No recipient selected",
	summary_now: "Send summary now",
	summary_sent: "Summary sent",
	summary_empty: "Nothing to summarize right now",
	show_welcome: "Show welcome",
	open_integration: "Integration settings",
	news_sleepy_title: "Sleeping devices no longer count as failed",
	news_sleepy_text: "Some integrations list a sensor that only wakes up every few hours as unavailable in between. While it reports in its rhythm, that is no finding any more.",
	news_ends_title: "Battery notes that end by themselves",
	news_ends_text: "“Battery level missing” goes away when the battery entity is disabled. And after “Battery replaced” Pulse no longer waits for a report from devices that have nothing to report.",
	whats_new_title: "New in Pulse {version}",
	welcome_rhythm_title: "Knows every rhythm",
	welcome_rhythm_text: "Pulse has already learned from the last 10 days how often each device reports.",
	welcome_listen_title: "Only listens",
	welcome_listen_text: "It never queries a device. That costs no battery and no radio traffic.",
	welcome_notify_title: "Tells you in time",
	welcome_notify_text: "Important things right away, everything else once a day – with quiet hours.",
	welcome_zigbee_title: "Zigbee signs of life",
	welcome_zigbee_text: "Let Zigbee2MQTT add a timestamp to every message.",
	continue: "Continue",
	version: "Version {version}",
	today_cap: "Today",
	yesterday_cap: "Yesterday",
	builtin_title: "Built-in signs of life",
	builtin_zha_hint: "ZHA marks a battery device unavailable 6 hours after its last message. Until then it counts as reachable. Nothing to switch on.",
	builtin_matter_hint: "Matter reports by itself whether a device is reachable. Nothing to switch on.",
	zigbee_active: "Active",
	zigbee_requested: "Requested",
	zigbee_confirm_title: "Turn on Zigbee signs of life?",
	zigbee_confirm_text: "Pulse turns on “last_seen” and “availability” in Zigbee2MQTT. Pulse then also notices reports without a new value and spots radio dropouts sooner.",
	zigbee_confirm_side: "Zigbee devices that have gone quiet then show up as unavailable in Home Assistant. Battery devices don’t send anything extra. You can change this back any time in the Zigbee2MQTT settings.",
	zigbee_confirm_go: "Turn on",
	cancel: "Cancel",
	level_unreliable: "Rechargeable – percentage says little, Pulse watches the rhythm",
	replaced_undone: "Change removed",
	filter_clear: "Remove filter",
	filter_label: "Only: {what}",
	whats_new_all: "All changes",
	replaced_now: "Record battery change",
	battery_none_low: "None low",
	battery_low_one: "1 low",
	battery_low_many: "{count} low",
	hero_all: "All {count} devices",
	hero_some: "{ok} of {total} devices",
	hero_some_short: "{ok} of {total}",
	hero_beat: "are in rhythm.",
	hero_beat_short: "in rhythm.",
	hero_one: "Your only device",
	hero_beat_one: "is in rhythm.",
	hero_beat_off: "is silent.",
	hero_learn1: "Pulse",
	hero_learn2: "is learning.",
	hero_none1: "No battery",
	hero_none2: "devices yet.",
	sent_silent_for: "{name} has been silent for {span}.",
	sent_silent_since: "{name} has been silent since {day}.",
	sent_battery: "{name} needs a new battery soon.",
	sent_battery_low: "{name} needs a new battery.",
	sent_unavailable: "{name} is unreachable.",
	sent_unavailable_often: "{name} keeps dropping out.",
	sent_partner: "{name} is silent while {partner} is active.",
	sent_other: "{name}: {reason}",
	sent_more: "And {count} more.",
	sent_all_good: "Every device checks in as usual.",
	sent_learning: "Pulse is learning how often each device checks in.",
	span_minutes: "{n} minutes",
	span_hours: "{n} hours",
	span_hour: "1 hour",
	span_days: "{n} days",
	span_day: "1 day",
	yesterday: "yesterday",
	flag_silent: "Silent for {span}",
	flag_gone: "Unreachable for {span}",
	group_need: "Needs you",
	group_watch: "Watching",
	group_rhythm: "In rhythm",
	group_learning: "Learning",
	monitor_head: "{count} devices · 7 days",
	monitor_head_one: "1 device · 7 days",
	day_title: "Your day with Pulse",
	day_to: "To {names}",
	day_nobody: "No recipient yet",
	status_battery: "Battery {level}%",
	new_battery: "New battery",
	dh_silent: "Silent for {span}.",
	dh_unavailable: "Unreachable.",
	dh_unavailable_for: "Unreachable for {span}.",
	dh_unavailable_often: "Keeps dropping out.",
	dh_partner: "Silent, partner active.",
	dh_battery: "Battery at {level}%.",
	dh_learning: "Still learning.",
	dh_ok: "In rhythm.",
	dh_ignored: "Not monitored.",
	dh_watch: "Unusually quiet.",
	detail_every: "Usually checks in {every}. Last report {when}.",
	heartbeat_title: "Heartbeat",
	heartbeat_days: "{days} days",
	heartbeat_range: "Period",
	heartbeat_reach_legend: "Pale = reachable, nothing reported",
	heartbeat_hatch_legend: "Hatched = no data",
	times_title: "Report times",
	times_day: "{day}, reports: {count}",
	times_none: "No reports on this day.",
	times_note: "Reports less than {minutes} minutes apart count as one.",
	times_prev: "Previous day",
	times_next: "Next day",
	heartbeat_legend: "Tick = report · taller = several",
	with_partner: "With partner device",
	partner_quiet: "{partner} keeps checking in – only {name} is silent.",
	partner_both: "Both check in as usual.",
	stat_changed: "Replaced",
	welcome_head1: "Pulse",
	welcome_head2: "listens.",
	welcome_lead: "Every battery device has a rhythm. Pulse knows it – and notices when it skips.",
	ignored_count: "{count} not monitored",
	show_list: "Show list",
	device_settings: "Settings",
	no_data_legend: "No data – Pulse wasn’t running",
	stat_rechargeable: "Rechargeable · rough",
	set_head: "Pulse checks in at {time}.",
	set_quiet: "Quiet {start}–{end}.",
	set_no_quiet: "No quiet hours.",
	set_failed: "failed devices",
	set_check: "“Check”",
	set_battery: "batteries",
	set_group: "{names} {level}",
	set_level_now: "right away",
	set_level_daily: "in the summary",
	set_level_off: "never",
	unit_volt: "{value} V",
	unit_millivolt: "{value} mV",
	unit_percent: "{value}%",
	battery_flag_low: "Low",
	battery_flag_ok: "OK",
	battery_count_type: "{count} × {type}",
	hour_label: "{h}:00",
	filter_empty: "No device in this filter.",
	heartbeat_aria: "{count} reports in {days} days",
	replaced_undo_failed: "Could not undo the change",
	more_for: "More for {name}",
	z2m_base: "Zigbee2MQTT topic",
	z2m_base_hint: "MQTT base topic, default is zigbee2mqtt. Only change it if your Zigbee2MQTT uses a different one.",
	z2m_base_invalid: "Invalid topic: not empty, no # or +, no slash at the start or end.",
	on: "On",
	advanced: "Base topic",
	snooze_cancel: "Cancel reminder",
	snooze_cancelled: "Reminder cancelled",
	read_only: "Only admins can make changes.",
	levels_hint: "Failed: silent much longer than usual or unreachable. Check: unusually quiet or battery below 10%. “Watching” stays in the panel.",
	recipients_hint: "New phones are added automatically until you change something here. Other services such as Telegram, mail or groups only get messages once you switch them on.",
	recovered_hint: "Also detected battery changes.",
	arrive_hint: "Notifications wait until one of the selected people is home. Applies to all recipients.",
	persons_none: "No person found in Home Assistant.",
	learning_hint: "Still learning: needs about 7 reports to know the rhythm. A device that only reports on actions takes longer.",
	learning_one: "Pulse is still getting to know 1 device.",
	learning_many: "Pulse is still getting to know {count} devices.",
	pill_learning: "Learning",
	pill_waiting: "Waiting",
	status_waiting: "Waiting",
	dh_waiting: "Waiting for the first report.",
	sent_waiting: "{name} is waiting for its first report after the battery change.",
	day_line_summary: "Summary {time}",
	day_line_quiet: "Quiet {start} to {end}",
	day_line_no_quiet: "No quiet hours",
	hero_need1: "{count} devices",
	hero_need1_one: "One device",
	hero_need: "need you.",
	hero_need_one: "needs you.",
	hero_sub: "{ok} of {total} in rhythm.",
	sent_strays_since: "{name} has barely checked in since {day}, last {last}.",
	sent_strays_for: "{name} has barely checked in for {span}, last {last}.",
	sent_startup: "{name} hasn’t checked in since the restart.",
	sent_pause: "{name} hasn’t checked in since the pause.",
	sent_radio_only: "{name} is on the air but sends no values.",
	sent_battery_missing: "{name} no longer reports its battery.",
	flag_strays: "Barely any for {span}",
	status_cloud: "Cloud silent",
	dh_strays: "Barely any for {span}.",
	dh_cloud: "Cloud not responding.",
	dh_startup: "No report since the restart.",
	dh_pause: "No report since the pause.",
	dh_radio_only: "On the air, no values.",
	dh_battery_missing: "Battery level missing.",
	forecast_too_short: "Not observed long enough for a forecast",
	forecast_flat: "Percentage barely changes – no forecast yet",
	forecast_coarse: "Reports only coarse steps – no forecast",
	forecast_untrusted: "Rechargeable percentage says too little – no forecast",
	forecast_noisy: "Values fluctuate too much – no forecast",
	forecast_days: "Only a few days left",
	forecast_weeks: "Lasts about {lo}–{hi} more weeks",
	forecast_months: "Lasts about {lo}–{hi} more months",
	forecast_years: "Lasts about {lo}–{hi} more years",
	due_line: "Due in the next 8 weeks: {items}",
	battery_due_many: "{count} due soon",
	battery_due_one: "1 due soon",
	cloud_outage_one: "{name} cloud not responding – 1 device affected",
	cloud_outage_many: "{name} cloud not responding – {count} devices affected",
	cloud_device: "Cloud device",
	important_badge: "Important",
	mark_important: "Mark as important",
	unmark_important: "No longer important",
	important_devices: "Important devices",
	important_unreachable: "Important device unreachable",
	after_minutes: "after {n} min",
	often_calm: "Unavailable often ends",
	often_calm_after: "after {n} h stable",
	often_calm_week: "after 7 days",
	filter_important: "Important",
	filter_battery: "Battery",
	ignore_action: "Stop monitoring",
	no_devices: "No battery devices found yet.",
	connection_lost: "Connection lost – Pulse shows the last state and is reconnecting.",
	heartbeat_failed: "The heartbeat could not be loaded.",
	reload: "Reload",
	search_label: "Search devices",
	health_title: "Radio counter",
	health_hint: "Spots devices that are on the air but no longer send values.",
	health_confirm_title: "Turn on the radio counter?",
	health_confirm_text: "Pulse turns on the health check in Zigbee2MQTT. Zigbee2MQTT then counts how often each device transmits – so Pulse can spot devices that are still on the air but no longer send values.",
	health_confirm_side: "Battery devices don’t send anything extra. You can turn it off any time in Zigbee2MQTT under Settings.",
	partner_suggest: "Suggestion: {name}",
	partner_suggest_why: "often active together",
	partner_accept: "Use",
	partner_dismiss: "Dismiss",
	new_forecast_title: "Battery forecast",
	new_forecast_text: "Each device shows roughly how long its battery will last. The overview lists which batteries are due in the coming weeks.",
	new_hero_title: "Problems first",
	new_hero_text: "When a device needs you, the headline says so. Important devices carry a star.",
	new_radio_title: "On the air, no values",
	new_radio_text: "With the Zigbee2MQTT radio counter, Pulse notices when a device still transmits but no longer measures anything.",
	new_cloud_title: "Calm during cloud outages",
	new_cloud_text: "If a cloud stops responding, you get one summary instead of many alerts. Pulse also suggests matching partner devices.",
	new_calver_title: "New version numbers",
	new_calver_text: "From now on versions read year.month.release: 26.10.4 is the fourth release in October 2026. The jump from 1.1.0 is intended – updates are found as usual.",
	due_untyped: "type unknown: {names}",
	beta: "Beta",
	mains_beta: "Watch mains-powered devices",
	mains_beta_hint: "Also devices on the mains: lamps, plugs, covers, thermostats … from any integration. Pulse tells you when one is no longer reachable or goes silent although it usually reports regularly. Devices that are often gone by themselves (standby, switched off) are learned and stay quiet.",
	mains_devices: "Mains-powered devices",
	filter_mains: "Mains-powered",
	mains_chip: "Mains",
	mains_note: "Powered from the mains, no battery. Pulse watches whether it is reachable and, if it reports regularly, whether it goes silent.",
	texts: "Texts",
	texts_hint: "Your own titles and texts for notifications about one device. Summaries stay as they are.",
	tpl_failed: "Failed",
	tpl_check: "Check",
	tpl_battery: "Battery",
	tpl_recovered: "Back again",
	tpl_default: "Default",
	tpl_custom: "Custom",
	tpl_title_field: "Title",
	tpl_message_field: "Text",
	tpl_vars: "Placeholders",
	tpl_vars_hint: "Tap to insert. {area} stays empty when the room is already in the name; empty values vanish with their “ · ”.",
	tpl_preview: "Preview",
	tpl_reset: "Use default",
	tpl_save: "Save",
	new_unreachable_title: "Important devices sooner",
	new_unreachable_text: "How long an important device may be unreachable before Pulse says “Check” is now up to you, under Settings › Special cases: 2, 5, 10 or 20 minutes.",
	new_often_title: "Getting worse? Pulse notices",
	new_often_text: "If a mains device suddenly drops out much more often than the week before, Pulse no longer takes it for a habit: it shows “Keeps dropping out” and reports an outage after two hours again.",
	new_rename_title: "Renaming is no sign of life",
	new_rename_text: "Renaming a device or changing an entity’s name, icon, area, unit or ID no longer counts as a report. A sensor that has been silent for days stays silent after you rename it, also after a restart.",
	new_snooze_title: "Remind me later",
	new_snooze_text: "“Remind later” now offers tomorrow, in a week or in a month. Notifications also get “Remind in a week”.",
	new_local_title: "More devices by themselves",
	new_local_text: "ESPHome voice assistants like the Home Assistant Voice PE and SMLIGHT coordinators are now watched by themselves. A coordinator on Wi-Fi no longer counts as gone just because its Ethernet is off.",
	new_mains_title: "Mains-powered devices are now on",
	new_mains_text: "Pulse now also watches lamps, plugs and switches on the mains, from any integration. Devices that are often off are learned. Turn it off under Settings.",
	new_layout_title: "Easier to scan",
	new_layout_text: "Rooms stand out in the lists, and Settings has its own tab: mains-powered devices and Zigbee2MQTT live there now, Notifications is only about notifications.",
	new_texts_title: "Your own words",
	new_texts_text: "Change the title and text of every notification, with placeholders and a preview.",
	new_labels_title: "Labels instead of clicks",
	new_labels_text: "The HA label pulse_important or pulse_ignore on a device is enough. Notifications now name the room.",
	new_languages_title: "Eight languages",
	new_languages_text: "Pulse now also speaks Italian, Polish and Portuguese, next to English, German, French, Spanish and Dutch.",
	manual_title: "Added by hand",
	manual_add: "Add device",
	manual_hint: "Cameras, speakers, robot vacuums or any other device Pulse does not watch by itself. Pulse tells you when one is no longer reachable; whether it is playing, idle or off does not matter. Works also with mains-powered devices switched off.",
	manual_remove: "Remove {name}",
	manual_added: "{name} is watched now.",
	manual_removed: "{name} is no longer watched.",
	manual_search: "Search name, room or integration",
	manual_none: "Pulse already watches every device it could.",
	manual_no_match: "No device matches.",
	manual_loading: "Loading devices …",
	manual_chip: "Added by hand",
	manual_note: "Added by hand. Pulse watches whether it is reachable and, if it reports regularly, whether it goes silent.",
	battery_entity: "Battery sensor",
	battery_entity_none: "None",
	battery_entity_gone: "{name} (no longer there)",
	battery_entity_hint: "Optional: a sensor of this device that reports its battery (voltage or percent). It is only shown and changes nothing: no battery status, no battery change detection.",
	new_manual_title: "Add any device",
	new_manual_text: "Cameras, Echo speakers, robot vacuums or any network device: add them under Settings, Pulse then tells you when one is no longer reachable.",
	batch_title_replaced: "Record battery change",
	batch_title_battery: "Battery settings for several devices",
	batch_day: "Changed on",
	batch_day_hint: "Pick the day the batteries really went in. Reports since then count for the new batteries.",
	batch_keep: "Leave as is",
	batch_settings_hint: "Only what you change here is applied; everything else stays as it is on each device.",
	batch_devices: "Devices · {count} chosen",
	batch_search: "Search name, model or room",
	batch_all_model: "All {model} (+{count})",
	batch_none: "No battery devices yet.",
	batch_next: "Continue ({count})",
	batch_back: "Back",
	batch_confirm_today: "New batteries today in:",
	batch_confirm_day: "New batteries on {day} in:",
	batch_go_replaced: "Record for {count}",
	batch_go_battery: "Apply to {count}",
	batch_done_replaced: "Battery change recorded for {count} devices",
	batch_done_battery: "Battery settings applied to {count} devices",
	batch_menu: "Several",
	batch_menu_replaced: "Record a battery round…",
	batch_menu_battery: "Set battery for several…",
	replaced_earlier: "Changed on an earlier day…",
	group_snoozed: "Postponed",
	group_off: "Off on purpose",
	status_powered_off: "Switched off",
	status_season_off: "Off for the season",
	season_off: "Off for the season",
	season_off_hint: "Quiet while it is put away. Pulse watches it again as soon as it reports.",
	season_off_done: "Off for the season",
	season_on_done: "Watched again",
	power_switch: "Powered by",
	power_switch_hint: "While this switch is off, the device is not missed",
	power_switch_none: "None",
	power_switch_intro: "The plug or wall switch this device hangs on. While it is off, Pulse expects nothing from the device, and the off time is left out of its rhythm.",
	power_switch_remove: "No switch",
	power_switch_done: "Switch linked",
	power_switch_removed: "Switch removed",
	labels_title: "Labels",
	labels_hint: "Ignore: never watched, like pulse_ignore. Seasonal: quiet while put away; once it reports again Pulse watches it, and when it goes away again you confirm “Off for the season”.",
	labels_none: "Create labels in Home Assistant (Settings, Areas, labels and zones) and give them to devices; then choose here what they mean for Pulse.",
	label_normal: "Normal",
	label_ignore: "Ignore",
	label_seasonal: "Seasonal",
	notes_import: "Fill in from Battery Notes",
	notes_import_hint: "Type, count and last change for {count} devices, only where Pulse knows nothing yet",
	notes_overwrite: "Take everything from Battery Notes",
	notes_overwrite_hint: "Also replaces types and counts already set in Pulse",
	notes_follow: "Follow battery changes",
	notes_follow_hint: "A change recorded in Battery Notes is recorded in Pulse too",
	notes_done: "Battery Notes: {types} types, {changes} changes taken over",
	news_times_title: "The heartbeat in detail",
	news_times_text: "Pick a day in a device’s heartbeat calendar to see when it reported, or look back 14 days instead of 7. Pale marks show when it was reachable but had nothing to report.",
	news_facets_title: "Battery type, model and maker",
	news_facets_text: "Group, sort and filter the device list by battery type, model and more, and combine it all. The search finds battery types too.",
	news_rhythmbar_title: "The rhythm bar in the detail",
	news_rhythmbar_text: "A device now shows the coloured bar from the list above its seven day calendar, with the same colours.",
	news_batch_title: "Batteries for several devices",
	news_batch_text: "Under Devices, Batteries: record a whole battery round with its real date, or set type and count for all identical devices at once.",
	news_off_title: "Off on purpose",
	news_off_text: "Link the plug a device hangs on, or give it a seasonal label: while it is off, Pulse stays quiet and leaves that time out of its rhythm.",
	news_later_title: "Postponed stays aside",
	news_later_text: "A problem you postponed no longer counts as needing you. It waits in its own section until its reminder is due.",
	news_notes_title: "Works with Battery Notes",
	news_notes_text: "Take battery types, counts and the last change over from Battery Notes, and changes recorded there show up in Pulse too.",
	news_card_title: "A card for your dashboards",
	news_card_text: "Add Pulse to any dashboard: as a tile, an overview of the devices that need you, or your battery shopping list.",
	pause_1h: "Pause for 1 hour",
	pause_4h: "Pause for 4 hours",
	pause_open_menu: "Pause until I resume",
	pause_resume: "Resume Pulse",
	pause_done: "Pulse is paused",
	pause_resumed: "Pulse is listening again",
	pause_until: "Paused until {when}",
	pause_open: "Paused until you resume",
	pause_text: "No notifications, critical ones neither, and this time does not count as silence. Messages held back go out afterwards, unless the device is fine again.",
	news_pause_title: "Pause for maintenance",
	news_pause_text: "Rebuilding the Zigbee network or moving the router? Pause Pulse in the ⋮ menu or with pulse.pause: no notifications, and the time does not count as silence.",
	stock: "Battery stock",
	stock_intro: "Enter how many spare batteries you have. Pulse takes them off with every battery change and tells you when to buy more. Rechargeable batteries are not counted.",
	stock_none: "Not counted",
	stock_tap: "Tap to enter your spare batteries",
	stock_ok: "Enough in stock",
	stock_buy: "Buy more",
	stock_spare: "{count} spare",
	stock_count: "Count",
	stock_stop: "Stop counting",
	stock_reserve: "Reserve",
	stock_reserve_hint: "Keep this many after the changes of the next 8 weeks",
	stock_info: "{installed} in devices · {need} needed in 8 weeks",
	stock_devices: "Show devices with {type}",
	stock_batteries_one: "1 battery",
	stock_batteries: "{count} batteries",
	stock_to_buy: "Buy {count}",
	stock_other: "Another type",
	stock_add: "Add",
	stock_fewer: "Fewer",
	stock_more: "More",
	change_title: "Battery change",
	change_delete: "Delete this entry",
	change_delete_confirm: "Delete the battery change of {day} for {name}? All other entries stay as they are.",
	change_delete_go: "Delete",
	change_removed: "Entry deleted",
	change_moved: "Date corrected",
	change_gone: "This entry no longer exists",
	changes_all: "Show all {count}",
	changes_hint: "Tap an entry to correct its date or to delete it.",
	news_builtin_title: "Built-in signs of life",
	news_builtin_text: "Settings now show how many devices ZHA and Matter already vouch for by themselves, so you see there is nothing to switch on there.",
	news_batterylabel_title: "The battery in the message",
	news_batterylabel_text: "Battery notifications now name the battery, for example “Bathroom · 2× AAA · Battery at 8 %”. Use {battery} in your own texts too.",
	news_zhaevents_title: "Leak sensors on ZHA stay calm",
	news_zhaevents_text: "Battery devices on ZHA that only report on events no longer show as failed while ZHA still hears them.",
	news_often_title: "One bad night is not forever",
	news_often_text: "A device that kept dropping out for one night showed \"Unavailable often\" for a week. Now it ends once the device runs stable again, after 24 hours by default. You can change it under Notifications, Special cases.",
	news_reachable_title: "Reachable devices no longer look dead",
	news_reachable_text: "A device that rarely reports, such as a Tado valve, looked dead on the Devices page. The bar now shows in pale violet when it was reachable. Tall bars are still only real reports.",
	news_changes_title: "Correct or delete battery changes",
	news_changes_text: "Recorded a change on the wrong day or just for testing? In the device detail under Battery changes, tap an entry to correct its date or to delete it. All other entries stay as they are.",
	news_nobattery_title: "Devices without a battery",
	news_nobattery_text: "A siren or sensor that runs on USB instead of batteries: set its kind of battery to \"No battery (USB or mains)\". Pulse keeps watching it and no longer expects a battery level.",
	news_recharge_title: "Rechargeables stay out of the stock",
	news_recharge_text: "Rechargeable batteries are charged, not bought, so they no longer count in the battery stock and the shopping list. If you use disposable batteries in IKEA PARASOLL, BADRING or VALLHORN, set their kind to Alkaline. New: the kind \"Built-in rechargeable\", and a tap on the device count shows where a battery type is used.",
	news_stock_title: "Battery stock",
	news_stock_text: "Enter your spare batteries under Overview > Battery stock. Pulse takes them off with every battery change, the shopping list only shows what is missing, and you hear when a type runs short.",
	stock_add_type: "Add a type",
	stock_pick: "Choose",
	stock_other_type: "Other …",
	sort_by: "Sort: {what}",
	sort_name: "Name",
	sort_status: "Status",
	sort_battery: "Battery level",
	sort_last: "Last report",
	filter_menu: "Filter",
	batch_menu_flags: "Mark or ignore several",
	batch_title_flags: "Several devices",
	batch_important: "Important",
	batch_watch: "Watching",
	batch_flags_hint: "Devices with a Pulse label in Home Assistant are left out: the label decides for them.",
	batch_go_flags: "Change {count} devices",
	batch_done_flags: "{count} devices changed",
	mass_outage_title: "{count} devices of {integration} went quiet at the same time",
	mass_outage_text: "Probably not the devices themselves but what connects them: a bridge, coordinator or hub. Check that first.",
	why_title: "Why this status?",
	why_listens: "Pulse listens to {count} values of this device. Every real report counts as a sign of life.",
	why_listens_one: "Pulse listens to one value of this device. Every real report counts as a sign of life.",
	why_exact: "Zigbee2MQTT stamps every message, so reports without a new value count too.",
	why_via_yes: "{via} says whether it is reachable. Right now it is.",
	why_via_no: "{via} says whether it is reachable. Right now it is not.",
	why_cloud: "Cloud device: the cloud polls it, so only real changes of a value count, not the polls.",
	why_silence_reachable: "Silence does not count while it is reachable: it may simply have nothing to report.",
	why_silence_mains: "Mains device: only \"unavailable\" counts as gone, silence does not.",
	why_silence_rhythm: "It usually reports {every}. Silence counts once it is clearly longer than that.",
	why_learning: "Pulse is still learning how often it reports. Until then only long silence counts.",
	why_seasonal: "Seasonal: when it goes quiet, Pulse asks whether it is off for the season.",
	cloud_switch: "Cloud device",
	cloud_switch_hint: "Only changes of a value count as signs of life, not the polls of the cloud. Pulse sets this by itself for known cloud integrations.",
	pause_date_menu: "Pause until a date …",
	pause_date_title: "Pause until a date",
	pause_date_label: "Watch again on",
	pause_date_hint: "No notifications until that day begins, at most 30 days. Messages held back arrive then. After a pause of a day or more you get a note that Pulse is watching again.",
	pause_date_go: "Pause",
	seasonal_areas_title: "Seasonal areas",
	seasonal_areas_hint: "Every device in a seasonal area counts as seasonal, like with a seasonal label: when it goes quiet, Pulse asks whether it is off for the season.",
	seasonal_areas_none: "There are no areas in Home Assistant yet.",
	weekly_summary: "Weekly overview",
	weekly_summary_hint: "Once a week at the time of the daily summary: how many devices are in rhythm, which need you, battery changes and what is due soon. Not while Pulse is paused.",
	weekly_day: "Day",
	news_listtools_title: "Filter, sort, change several",
	news_listtools_text: "The device list filters by status, importance or battery and sorts by name, status, battery level or last report. Mark several devices as important or ignore them in one go.",
	news_holiday_title: "Holiday house and winter break",
	news_holiday_text: "Pause until a date, with a note when Pulse watches again and a weekly reminder for a pause without an end. Whole areas can be seasonal, and a weekly overview can come as a notification.",
	news_why_title: "Why this status?",
	news_why_text: "The device detail explains what Pulse listens to and who vouches for the device. Cloud devices can be set by hand, Ring and Eufy batteries count as built in, and the overview points out when many devices of one bridge go quiet at once.",
	group_type: "battery type",
	group_model: "device model",
	sort_type: "Battery type",
	sort_model: "Device model",
	sort_area: "Area",
	facet_maker: "Manufacturer",
	facet_status: "Show",
	facet_any: "All",
	type_missing: "Battery type not set",
	maker_missing: "Manufacturer unknown",
	model_missing: "Model unknown",
	filter_title: "Filter devices",
	filter_hint: "The filters combine. Each one only offers what the others leave.",
	filter_reset: "Remove all filters",
	filter_reset_short: "Reset",
	filter_show: "Show {count} devices",
	filter_show_one: "Show 1 device",
	filter_count: "{count} of {total} devices",
	collapse_all: "Collapse all",
	expand_all: "Expand all",
	picker_search: "Search the list",
	picker_none: "Nothing matches “{query}”."
}, Je = {
	de: Ke,
	fr: {
		title: "Pulse",
		subtitle: "Remarque quand un capteur sur pile se tait – il ne fait qu’écouter et ne coûte aucune pile.",
		tab_overview: "Vue d’ensemble",
		tab_devices: "Appareils",
		tab_notify: "Notifications",
		tab_options: "Réglages",
		options_hl1: "{count} appareils",
		options_hl1_one: "Un appareil",
		options_hl2: "Pulse écoute.",
		options_sub: "Choisissez ce que Pulse surveille et ce qu’il lit en plus.",
		options_sub_mains: "Dont {mains} sur secteur. Choisissez ce que Pulse surveille et ce qu’il lit en plus.",
		options_watch: "Surveiller",
		close: "Fermer",
		more: "Plus",
		loading: "Chargement de Pulse …",
		not_loaded: "Pulse n’est pas encore configuré. Ajoutez l’intégration sous Paramètres → Appareils et services.",
		status_ok: "En rythme",
		status_learning: "Apprend",
		status_watch: "À surveiller",
		status_check: "À vérifier",
		status_failed: "En panne",
		ignored: "Non surveillé",
		batteries: "Piles",
		nothing_due: "Rien à changer",
		last_change: "Dernier changement",
		zigbee: "Zigbee2MQTT",
		zigbee_hint: "Horodatage sur chaque message – sans consommation supplémentaire.",
		zigbee_devices: "Appareils Zigbee",
		zigbee_sent: "Envoyé à Zigbee2MQTT",
		recipients: "Destinataires",
		quiet: "Heures calmes",
		off: "Désactivé",
		replaced: "Pile remplacée",
		replaced_done: "Changement enregistré",
		later: "Rappeler plus tard",
		later_24: "Rappeler demain",
		later_168: "Rappeler dans une semaine",
		later_720: "Rappeler dans un mois",
		later_done_24: "Pulse vous le rappellera demain",
		later_done_168: "Pulse vous le rappellera dans une semaine",
		later_done_720: "Pulse vous le rappellera dans un mois",
		snoozed_until: "Rappel {when}",
		details: "Détails",
		ignore: "Non surveillé",
		label_set: "Défini par l’étiquette Home Assistant « {label} ».",
		ignore_hint: "Pulse laisse cet appareil tranquille.",
		ignored_done: "{name} n’est plus surveillé",
		resume: "Surveiller à nouveau",
		undo: "Annuler",
		search: "Rechercher parmi {count} appareils",
		search_one: "Rechercher parmi 1 appareil",
		group_by: "Grouper par {what}",
		group_area: "pièce",
		group_status: "état",
		group_none: "Sans regroupement",
		col_last: "Dernier signal",
		no_area: "Sans pièce",
		no_results: "Aucun appareil ne correspond à « {query} ».",
		battery: "Pile",
		voltage: "Tension",
		battery_type: "Type",
		battery_count: "Nombre",
		chemistry: "Technologie",
		chem_nimh: "Pile rechargeable (NiMH)",
		chem_alkaline: "Alcaline",
		chem_lithium: "Lithium",
		chem_builtin: "Accumulateur intégré",
		stat_builtin: "Intégré",
		chem_none: "Pas de pile (USB ou secteur)",
		no_battery_note: "Sans pile : alimenté par USB ou par un adaptateur secteur. Pulse continue de vérifier qu’il se manifeste et n’attend aucun niveau de pile.",
		chem_unknown: "Inconnue",
		type_unknown: "Non défini",
		replaced_history: "Changements de pile",
		never_replaced: "Aucun changement enregistré",
		monitoring: "Surveillance",
		important: "Appareil important",
		important_hint: "Limites plus strictes, « À vérifier » arrive aussitôt, pannes en alerte critique si vous le souhaitez.",
		partner: "Appareil partenaire",
		partner_hint: "Se déclenchent souvent ensemble, p. ex. serrure et contact de porte. Si l’un se tait, Pulse le remarque plus tôt.",
		partner_gone: "Appareil supprimé",
		partner_none: "Aucun",
		open_device: "Ouvrir la page de l’appareil",
		just_now: "à l’instant",
		minutes_ago: "il y a {n} min",
		hours_ago: "il y a {n} h",
		days_ago: "il y a {n} jours",
		day_ago: "hier",
		every_minutes: "toutes les {n} min",
		every_hours: "toutes les {n} h",
		every_days: "tous les {n} jours",
		unknown: "—",
		reachable: "Joignable",
		today: "auj.",
		recipients_none: "Aucun téléphone avec l’app Home Assistant ni service notify trouvé.",
		when: "Quand notifier",
		level_failed: "En panne",
		level_check: "À vérifier",
		level_battery: "Pile bientôt vide",
		level_now: "Immédiatement",
		level_daily: "Chaque jour",
		level_off: "Désactivé",
		times: "Horaires",
		summary_time: "Résumé quotidien",
		quiet_from: "De",
		quiet_to: "À",
		quiet_hint: "Les notifications pendant les heures calmes arrivent ensuite. Les pannes d’appareils importants passent toujours, sauf si Pulse est en pause.",
		special: "Cas particuliers",
		critical: "Alertes critiques",
		critical_hint: "Détecteurs de fuite, détecteurs de fumée, serrures – passent outre le mode silencieux et la concentration",
		arrive: "Seulement si quelqu’un est à la maison",
		recovered: "Quand un appareil est de retour",
		try_it: "Essayer",
		test: "Envoyer une notification de test",
		test_done: "Test envoyé à {count} téléphone(s)",
		test_none: "Aucun destinataire sélectionné",
		summary_now: "Envoyer le résumé maintenant",
		summary_sent: "Résumé envoyé",
		summary_empty: "Rien à résumer pour le moment",
		show_welcome: "Afficher l’accueil",
		open_integration: "Paramètres de l’intégration",
		news_sleepy_title: "Les appareils en veille ne passent plus pour en panne",
		news_sleepy_text: "Certaines intégrations marquent comme indisponible un capteur qui ne se réveille que toutes les quelques heures. Tant qu’il se signale à son rythme, ce n’est plus un constat.",
		news_ends_title: "Des avis de pile qui se terminent seuls",
		news_ends_text: "« Niveau de pile manquant » disparaît quand l’entité de pile est désactivée. Et après « Pile remplacée », Pulse n’attend plus de signal des appareils qui n’ont rien à signaler.",
		whats_new_title: "Nouveautés de Pulse {version}",
		welcome_rhythm_title: "Connaît chaque rythme",
		welcome_rhythm_text: "Pulse a déjà appris des 10 derniers jours à quelle fréquence chaque appareil se signale.",
		welcome_listen_title: "Ne fait qu’écouter",
		welcome_listen_text: "Pulse n’interroge jamais un appareil. Cela ne coûte ni pile ni trafic radio.",
		welcome_notify_title: "Vous prévient à temps",
		welcome_notify_text: "L’important tout de suite, le reste une fois par jour – avec des heures calmes.",
		welcome_zigbee_title: "Signes de vie Zigbee",
		welcome_zigbee_text: "Zigbee2MQTT ajoute alors un horodatage à chaque message.",
		continue: "Continuer",
		version: "Version {version}",
		today_cap: "Aujourd’hui",
		yesterday_cap: "Hier",
		builtin_title: "Signes de vie intégrés",
		builtin_zha_hint: "ZHA marque un appareil à piles comme indisponible 6 h après son dernier message. Jusque-là, il compte comme joignable. Rien à activer.",
		builtin_matter_hint: "Matter indique lui-même si un appareil est joignable. Rien à activer.",
		zigbee_active: "Actif",
		zigbee_requested: "Demandé",
		zigbee_confirm_title: "Activer les signes de vie Zigbee ?",
		zigbee_confirm_text: "Pulse active « last_seen » et « availability » dans Zigbee2MQTT. Pulse remarque alors aussi les signaux sans nouvelle valeur et détecte plus vite les coupures radio.",
		zigbee_confirm_side: "Les appareils Zigbee devenus silencieux apparaissent alors comme indisponibles dans Home Assistant. Les appareils sur pile n’envoient rien de plus. Vous pouvez revenir en arrière à tout moment dans les paramètres de Zigbee2MQTT.",
		zigbee_confirm_go: "Activer",
		cancel: "Annuler",
		level_unreliable: "Pile rechargeable – le pourcentage dit peu, Pulse suit le rythme",
		replaced_undone: "Changement supprimé",
		filter_clear: "Retirer le filtre",
		filter_label: "Seulement : {what}",
		whats_new_all: "Toutes les nouveautés",
		replaced_now: "Enregistrer un changement de pile",
		battery_none_low: "Aucune faible",
		battery_low_one: "1 faible",
		battery_low_many: "{count} faibles",
		hero_all: "Les {count} appareils",
		hero_some: "{ok} appareils sur {total}",
		hero_some_short: "{ok} sur {total}",
		hero_beat: "sont en rythme.",
		hero_beat_short: "en rythme.",
		hero_one: "Votre seul appareil",
		hero_beat_one: "est en rythme.",
		hero_beat_off: "est silencieux.",
		hero_learn1: "Pulse",
		hero_learn2: "apprend encore.",
		hero_none1: "Aucun appareil",
		hero_none2: "sur pile pour l’instant.",
		sent_silent_for: "{name} est silencieux depuis {span}.",
		sent_silent_since: "{name} est silencieux depuis {day}.",
		sent_battery: "{name} aura bientôt besoin d’une pile neuve.",
		sent_battery_low: "{name} a besoin d’une pile neuve.",
		sent_unavailable: "{name} est injoignable.",
		sent_unavailable_often: "{name} décroche souvent.",
		sent_partner: "{name} est silencieux alors que {partner} est actif.",
		sent_other: "{name} : {reason}",
		sent_more: "Et {count} de plus.",
		sent_all_good: "Tous les appareils se signalent comme d’habitude.",
		sent_learning: "Pulse apprend à quelle fréquence chaque appareil se signale.",
		span_minutes: "{n} minutes",
		span_hours: "{n} heures",
		span_hour: "1 heure",
		span_days: "{n} jours",
		span_day: "1 jour",
		yesterday: "hier",
		flag_silent: "Silencieux depuis {span}",
		flag_gone: "Injoignable depuis {span}",
		group_need: "À traiter",
		group_watch: "À surveiller",
		group_rhythm: "En rythme",
		group_learning: "Apprend",
		monitor_head: "{count} appareils · 7 jours",
		monitor_head_one: "1 appareil · 7 jours",
		day_title: "Votre journée avec Pulse",
		day_to: "À {names}",
		day_nobody: "Aucun destinataire pour l’instant",
		status_battery: "Pile {level} %",
		new_battery: "Pile neuve",
		dh_silent: "Silencieux depuis {span}.",
		dh_unavailable: "Injoignable.",
		dh_unavailable_for: "Injoignable depuis {span}.",
		dh_unavailable_often: "Décroche souvent.",
		dh_partner: "Silencieux, partenaire actif.",
		dh_battery: "Pile à {level} %.",
		dh_learning: "Apprend encore.",
		dh_ok: "En rythme.",
		dh_ignored: "Non surveillé.",
		dh_watch: "Inhabituellement calme.",
		detail_every: "Se signale d’habitude {every}. Dernier signal {when}.",
		heartbeat_title: "Battements",
		heartbeat_days: "{days} jours",
		heartbeat_range: "Période",
		heartbeat_reach_legend: "Pâle = joignable, aucun signal",
		heartbeat_hatch_legend: "Hachuré = pas de données",
		times_title: "Heures des signaux",
		times_day: "{day}, signaux : {count}",
		times_none: "Aucun signal ce jour-là.",
		times_note: "Les signaux espacés de moins de {minutes} minutes comptent pour un seul.",
		times_prev: "Jour précédent",
		times_next: "Jour suivant",
		heartbeat_legend: "Trait = signal · plus haut = plusieurs",
		with_partner: "Avec l’appareil partenaire",
		partner_quiet: "{partner} continue de se signaler – seul {name} est silencieux.",
		partner_both: "Les deux se signalent comme d’habitude.",
		stat_changed: "Remplacée",
		welcome_head1: "Pulse",
		welcome_head2: "écoute.",
		welcome_lead: "Chaque appareil sur pile a son rythme. Pulse le connaît – et remarque quand il saute un battement.",
		ignored_count: "{count} non surveillés",
		show_list: "Afficher la liste",
		device_settings: "Paramètres",
		no_data_legend: "Pas de données – Pulse ne fonctionnait pas",
		stat_rechargeable: "Rechargeable · approximatif",
		set_head: "Pulse fait le point à {time}.",
		set_quiet: "Calme {start}–{end}.",
		set_no_quiet: "Sans heures calmes.",
		set_failed: "appareils en panne",
		set_check: "« À vérifier »",
		set_battery: "piles",
		set_group: "{names} {level}",
		set_level_now: "immédiatement",
		set_level_daily: "dans le résumé",
		set_level_off: "jamais",
		unit_volt: "{value} V",
		unit_millivolt: "{value} mV",
		unit_percent: "{value} %",
		battery_flag_low: "Faible",
		battery_flag_ok: "OK",
		battery_count_type: "{count} × {type}",
		hour_label: "{h}:00",
		filter_empty: "Aucun appareil dans ce filtre.",
		heartbeat_aria: "{count} signaux en {days} jours",
		replaced_undo_failed: "Impossible d’annuler le changement",
		more_for: "Plus pour {name}",
		z2m_base: "Topic Zigbee2MQTT",
		z2m_base_hint: "Topic de base MQTT, zigbee2mqtt par défaut. À modifier seulement si votre Zigbee2MQTT en utilise un autre.",
		z2m_base_invalid: "Topic invalide : non vide, sans # ni +, sans barre oblique au début ou à la fin.",
		on: "Activé",
		advanced: "Topic de base",
		snooze_cancel: "Annuler le rappel",
		snooze_cancelled: "Rappel annulé",
		read_only: "Seuls les administrateurs peuvent modifier.",
		levels_hint: "En panne : silencieux bien plus longtemps que d’habitude ou injoignable. À vérifier : inhabituellement calme ou pile sous 10 %. « À surveiller » reste dans le panneau.",
		recipients_hint: "Les nouveaux téléphones sont ajoutés automatiquement tant que vous ne changez rien ici. Les autres services comme Telegram, le mail ou les groupes ne reçoivent des messages qu’une fois activés.",
		recovered_hint: "Aussi les changements de pile détectés.",
		arrive_hint: "Les notifications attendent qu’une des personnes choisies soit à la maison. S’applique à tous les destinataires.",
		persons_none: "Aucune personne trouvée dans Home Assistant.",
		learning_hint: "Apprend encore : il faut environ 7 signaux pour connaître le rythme. Un appareil qui ne se signale que lors d’actions met plus de temps.",
		learning_one: "Pulse apprend encore à connaître 1 appareil.",
		learning_many: "Pulse apprend encore à connaître {count} appareils.",
		pill_learning: "Apprend",
		pill_waiting: "En attente",
		status_waiting: "En attente",
		dh_waiting: "En attente du premier signal.",
		sent_waiting: "{name} attend son premier signal après le changement de pile.",
		day_line_summary: "Résumé {time}",
		day_line_quiet: "Calme de {start} à {end}",
		day_line_no_quiet: "Sans heures calmes",
		hero_need1: "{count} appareils",
		hero_need1_one: "Un appareil",
		hero_need: "ont besoin de vous.",
		hero_need_one: "a besoin de vous.",
		hero_sub: "{ok} sur {total} en rythme.",
		sent_strays_since: "{name} ne se signale presque plus depuis {day}, dernier signal {last}.",
		sent_strays_for: "{name} ne se signale presque plus depuis {span}, dernier signal {last}.",
		sent_startup: "{name} ne s’est pas signalé depuis le redémarrage.",
		sent_pause: "{name} ne s’est pas manifesté depuis la pause.",
		sent_radio_only: "{name} émet, mais n’envoie aucune valeur.",
		sent_battery_missing: "{name} n’indique plus son niveau de pile.",
		flag_strays: "Presque rien depuis {span}",
		status_cloud: "Cloud silencieux",
		dh_strays: "Presque rien depuis {span}.",
		dh_cloud: "Le cloud ne répond pas.",
		dh_startup: "Aucun signal depuis le redémarrage.",
		dh_pause: "Aucun signal depuis la pause.",
		dh_radio_only: "Émet, sans valeurs.",
		dh_battery_missing: "Niveau de pile manquant.",
		forecast_too_short: "Pas encore observé assez longtemps pour une prévision",
		forecast_flat: "Le pourcentage bouge à peine – pas encore de prévision",
		forecast_coarse: "N’indique que des paliers grossiers – pas de prévision",
		forecast_untrusted: "Le pourcentage d’une pile rechargeable en dit trop peu – pas de prévision",
		forecast_noisy: "Les valeurs varient trop – pas de prévision",
		forecast_days: "Plus que quelques jours",
		forecast_weeks: "Tient encore environ {lo}–{hi} semaines",
		forecast_months: "Tient encore environ {lo}–{hi} mois",
		forecast_years: "Tient encore environ {lo}–{hi} ans",
		due_line: "À changer dans les 8 prochaines semaines : {items}",
		battery_due_many: "{count} bientôt à changer",
		battery_due_one: "1 bientôt à changer",
		cloud_outage_one: "Le cloud {name} ne répond pas – 1 appareil concerné",
		cloud_outage_many: "Le cloud {name} ne répond pas – {count} appareils concernés",
		cloud_device: "Appareil cloud",
		important_badge: "Important",
		mark_important: "Marquer comme important",
		unmark_important: "Retirer « important »",
		important_devices: "Appareils importants",
		important_unreachable: "Appareil important injoignable",
		after_minutes: "après {n} min",
		often_calm: "Fin de « Décroche souvent »",
		often_calm_after: "après {n} h stable",
		often_calm_week: "après 7 jours",
		filter_important: "Importants",
		filter_battery: "Pile",
		ignore_action: "Ne plus surveiller",
		no_devices: "Aucun appareil sur pile trouvé pour l’instant.",
		connection_lost: "Connexion perdue – Pulse affiche le dernier état et se reconnecte.",
		heartbeat_failed: "Impossible de charger les battements.",
		reload: "Recharger",
		search_label: "Rechercher des appareils",
		health_title: "Compteur radio",
		health_hint: "Repère les appareils qui émettent mais n’envoient plus de valeurs.",
		health_confirm_title: "Activer le compteur radio ?",
		health_confirm_text: "Pulse active le contrôle de santé (health) dans Zigbee2MQTT. Zigbee2MQTT compte alors combien de fois chaque appareil émet – Pulse peut ainsi repérer les appareils qui émettent encore mais n’envoient plus de valeurs.",
		health_confirm_side: "Les appareils sur pile n’envoient rien de plus. Vous pouvez le désactiver à tout moment dans les paramètres de Zigbee2MQTT.",
		partner_suggest: "Suggestion : {name}",
		partner_suggest_why: "souvent actifs ensemble",
		partner_accept: "Utiliser",
		partner_dismiss: "Ignorer",
		new_forecast_title: "Prévision des piles",
		new_forecast_text: "Chaque appareil indique à peu près combien de temps sa pile tiendra encore. La vue d’ensemble liste les piles à changer dans les semaines à venir.",
		new_hero_title: "Les problèmes d’abord",
		new_hero_text: "Quand un appareil a besoin de vous, le titre le dit. Les appareils importants portent une étoile.",
		new_radio_title: "Émet, sans valeurs",
		new_radio_text: "Avec le compteur radio de Zigbee2MQTT, Pulse remarque quand un appareil émet encore mais ne mesure plus rien.",
		new_cloud_title: "Calme pendant les pannes du cloud",
		new_cloud_text: "Si un cloud ne répond plus, vous recevez un seul résumé au lieu de nombreuses alertes. Pulse suggère aussi des appareils partenaires adaptés.",
		new_calver_title: "Nouveaux numéros de version",
		new_calver_text: "Désormais, les versions se lisent année.mois.version : 26.10.4 est la quatrième version d’octobre 2026. Le saut depuis 1.1.0 est voulu – les mises à jour sont détectées comme d’habitude.",
		due_untyped: "type inconnu : {names}",
		beta: "Bêta",
		mains_beta: "Surveiller les appareils sur secteur",
		mains_beta_hint: "Aussi les appareils sur secteur : lampes, prises, volets, thermostats … de toute intégration. Pulse vous prévient quand l’un d’eux n’est plus joignable ou se tait alors qu’il se manifeste d’habitude régulièrement. Les appareils souvent absents d’eux-mêmes (veille, éteints) sont appris et restent discrets.",
		mains_devices: "Appareils sur secteur",
		filter_mains: "Sur secteur",
		mains_chip: "Secteur",
		mains_note: "Alimenté par le secteur, sans pile. Pulse vérifie s’il est joignable et, s’il se signale régulièrement, s’il se tait.",
		texts: "Textes",
		texts_hint: "Vos propres titres et textes pour les notifications concernant un appareil. Les résumés restent tels quels.",
		tpl_failed: "En panne",
		tpl_check: "À vérifier",
		tpl_battery: "Pile",
		tpl_recovered: "De retour",
		tpl_default: "Par défaut",
		tpl_custom: "Personnalisé",
		tpl_title_field: "Titre",
		tpl_message_field: "Texte",
		tpl_vars: "Variables",
		tpl_vars_hint: "Touchez pour insérer. {area} reste vide si la pièce figure déjà dans le nom ; les valeurs vides disparaissent avec leur « · ».",
		tpl_preview: "Aperçu",
		tpl_reset: "Rétablir par défaut",
		tpl_save: "Enregistrer",
		new_unreachable_title: "Appareils importants plus tôt",
		new_unreachable_text: "Combien de temps un appareil important peut rester injoignable avant que Pulse indique « À vérifier » : à choisir sous Paramètres › Cas particuliers : 2, 5, 10 ou 20 minutes.",
		new_often_title: "Ça empire ? Pulse le voit",
		new_often_text: "Si un appareil sur secteur décroche soudain bien plus souvent que la semaine d’avant, Pulse n’y voit plus une habitude : il affiche « Décroche souvent » et signale de nouveau une panne après deux heures.",
		new_rename_title: "Renommer n’est plus un signe de vie",
		new_rename_text: "Renommer un appareil ou changer le nom, l’icône, la pièce, l’unité ou l’ID d’une entité ne compte plus comme un signal. Un capteur muet depuis des jours reste muet après l’avoir renommé, même après un redémarrage.",
		new_snooze_title: "Rappel plus tard",
		new_snooze_text: "« Rappeler plus tard » propose maintenant demain, dans une semaine ou dans un mois. Les notifications ont aussi « Rappeler dans une semaine ».",
		new_local_title: "Plus d’appareils tout seuls",
		new_local_text: "Les assistants vocaux ESPHome comme le Home Assistant Voice PE et les coordinateurs SMLIGHT sont désormais surveillés tout seuls. Un coordinateur en Wi-Fi ne compte plus comme absent simplement parce que son Ethernet est coupé.",
		new_mains_title: "Les appareils sur secteur sont activés",
		new_mains_text: "Pulse surveille désormais aussi lampes, prises et interrupteurs sur secteur, de toute intégration. Les appareils souvent éteints sont appris. À désactiver sous Réglages.",
		new_layout_title: "Plus lisible",
		new_layout_text: "Les pièces se distinguent dans les listes, et Réglages a son propre onglet : appareils sur secteur et Zigbee2MQTT y sont désormais, Notifications ne concerne plus que les notifications.",
		new_texts_title: "Vos propres mots",
		new_texts_text: "Modifiez le titre et le texte de chaque notification, avec des variables et un aperçu.",
		new_labels_title: "Des étiquettes plutôt que des clics",
		new_labels_text: "L’étiquette HA pulse_important ou pulse_ignore sur un appareil suffit. Les notifications indiquent désormais la pièce.",
		new_languages_title: "Huit langues",
		new_languages_text: "Pulse parle désormais aussi italien, polonais et portugais, en plus de l’anglais, l’allemand, le français, l’espagnol et le néerlandais.",
		manual_title: "Ajoutés à la main",
		manual_add: "Ajouter un appareil",
		manual_hint: "Caméras, enceintes, robots aspirateurs ou tout autre appareil que Pulse ne surveille pas de lui-même. Pulse vous prévient quand l’un d’eux n’est plus joignable ; qu’il joue, attende ou soit éteint ne compte pas. Fonctionne aussi quand la surveillance des appareils sur secteur est désactivée.",
		manual_remove: "Retirer {name}",
		manual_added: "{name} est maintenant surveillé.",
		manual_removed: "{name} n’est plus surveillé.",
		manual_search: "Chercher un nom, une pièce ou une intégration",
		manual_none: "Pulse surveille déjà tous les appareils possibles.",
		manual_no_match: "Aucun appareil ne correspond.",
		manual_loading: "Chargement des appareils …",
		manual_chip: "Ajouté à la main",
		manual_note: "Ajouté à la main. Pulse vérifie qu’il est joignable et, s’il se signale régulièrement, qu’il ne se tait pas.",
		battery_entity: "Capteur de batterie",
		battery_entity_none: "Aucun",
		battery_entity_gone: "{name} (n’existe plus)",
		battery_entity_hint: "Facultatif : un capteur de cet appareil qui indique sa batterie (tension ou pourcentage). Il est seulement affiché et ne change rien : pas d’état de batterie, pas de détection de changement de piles.",
		new_manual_title: "Ajouter n’importe quel appareil",
		new_manual_text: "Caméras, enceintes Echo, robots aspirateurs ou tout appareil réseau : ajoutez-les dans Réglages, Pulse vous prévient quand l’un d’eux n’est plus joignable.",
		batch_title_replaced: "Noter un remplacement de piles",
		batch_title_battery: "Piles pour plusieurs appareils",
		batch_day: "Remplacées le",
		batch_day_hint: "Choisissez le jour où les piles ont vraiment été remplacées. Les signaux depuis ce jour comptent pour les nouvelles piles.",
		batch_keep: "Ne pas modifier",
		batch_settings_hint: "Seul ce que vous modifiez ici est appliqué ; le reste ne change pas sur chaque appareil.",
		batch_devices: "Appareils · {count} choisis",
		batch_search: "Chercher un nom, un modèle ou une pièce",
		batch_all_model: "Tous les {model} (+{count})",
		batch_none: "Pas encore d’appareils à piles.",
		batch_next: "Continuer ({count})",
		batch_back: "Retour",
		batch_confirm_today: "Nouvelles piles aujourd’hui dans :",
		batch_confirm_day: "Nouvelles piles le {day} dans :",
		batch_go_replaced: "Noter pour {count}",
		batch_go_battery: "Appliquer à {count}",
		batch_done_replaced: "Remplacement noté pour {count} appareils",
		batch_done_battery: "Piles appliquées à {count} appareils",
		batch_menu: "Plusieurs",
		batch_menu_replaced: "Noter une tournée de piles…",
		batch_menu_battery: "Définir les piles de plusieurs…",
		replaced_earlier: "Remplacées un jour précédent…",
		group_snoozed: "Reportés",
		group_off: "Éteints exprès",
		status_powered_off: "Éteint",
		status_season_off: "Pause saisonnière",
		season_off: "Pause saisonnière",
		season_off_hint: "Silencieux tant qu’il est rangé. Pulse le surveille de nouveau dès qu’il se signale.",
		season_off_done: "En pause saisonnière",
		season_on_done: "De nouveau surveillé",
		power_switch: "Alimenté par",
		power_switch_hint: "Tant que cet interrupteur est éteint, l’appareil ne manque pas",
		power_switch_none: "Aucun",
		power_switch_intro: "La prise ou l’interrupteur auquel cet appareil est relié. Tant qu’il est éteint, Pulse n’attend rien de l’appareil et cette période ne compte pas dans son rythme.",
		power_switch_remove: "Aucun interrupteur",
		power_switch_done: "Interrupteur associé",
		power_switch_removed: "Interrupteur retiré",
		labels_title: "Étiquettes",
		labels_hint: "Ignorer : jamais surveillé, comme pulse_ignore. Saisonnier : silencieux tant qu’il est rangé ; dès qu’il se signale, Pulse le surveille, et quand il disparaît de nouveau, vous confirmez « Pause saisonnière ».",
		labels_none: "Créez des étiquettes dans Home Assistant (Paramètres, Pièces, étiquettes et zones) et attribuez-les aux appareils ; choisissez ensuite ici ce qu’elles signifient pour Pulse.",
		label_normal: "Normal",
		label_ignore: "Ignorer",
		label_seasonal: "Saisonnier",
		notes_import: "Compléter depuis Battery Notes",
		notes_import_hint: "Type, nombre et dernier remplacement pour {count} appareils, seulement là où Pulse ne sait encore rien",
		notes_overwrite: "Tout reprendre de Battery Notes",
		notes_overwrite_hint: "Remplace aussi les types et nombres déjà définis dans Pulse",
		notes_follow: "Suivre les remplacements",
		notes_follow_hint: "Un remplacement noté dans Battery Notes est aussi noté dans Pulse",
		notes_done: "Battery Notes : {types} types, {changes} remplacements repris",
		news_times_title: "Les battements en détail",
		news_times_text: "Touchez un jour dans le calendrier des battements d’un appareil pour voir quand il a envoyé un signal, ou remontez 14 jours au lieu de 7. Les traits pâles indiquent quand il était joignable sans rien signaler.",
		news_facets_title: "Type de pile, modèle et fabricant",
		news_facets_text: "Groupez, triez et filtrez la liste des appareils par type de pile, modèle et plus encore, le tout combinable. La recherche trouve aussi les types de pile.",
		news_rhythmbar_title: "La barre de rythme dans le détail",
		news_rhythmbar_text: "Un appareil affiche désormais la barre colorée de la liste au-dessus de son calendrier de sept jours, avec les mêmes couleurs.",
		news_batch_title: "Piles pour plusieurs appareils",
		news_batch_text: "Sous Appareils, Piles : noter toute une tournée de piles avec sa vraie date, ou définir type et nombre pour tous les appareils identiques d’un coup.",
		news_off_title: "Éteints exprès",
		news_off_text: "Associez la prise d’un appareil ou donnez-lui une étiquette saisonnière : tant qu’il est éteint, Pulse reste silencieux et ignore ce temps dans son rythme.",
		news_later_title: "Les reports restent à part",
		news_later_text: "Un problème reporté ne compte plus comme « a besoin de vous ». Il attend dans sa propre section jusqu’au rappel.",
		news_notes_title: "Fonctionne avec Battery Notes",
		news_notes_text: "Reprenez types, nombres et dernier remplacement depuis Battery Notes ; les remplacements notés là-bas arrivent aussi dans Pulse.",
		news_card_title: "Une carte pour vos tableaux de bord",
		news_card_text: "Ajoutez Pulse à n’importe quel tableau de bord : en tuile, en vue des appareils à traiter ou en liste d’achat de piles.",
		pause_1h: "Pause d’une heure",
		pause_4h: "Pause de 4 heures",
		pause_open_menu: "Pause jusqu’à la reprise",
		pause_resume: "Reprendre Pulse",
		pause_done: "Pulse est en pause",
		pause_resumed: "Pulse écoute de nouveau",
		pause_until: "En pause jusqu’à {when}",
		pause_open: "En pause jusqu’à la reprise",
		pause_text: "Aucune notification, même critique, et ce temps ne compte pas comme silence. Les messages retenus partent ensuite, sauf si l’appareil va de nouveau bien.",
		news_pause_title: "Pause pour la maintenance",
		news_pause_text: "Vous reconstruisez le réseau Zigbee ou déplacez le routeur ? Mettez Pulse en pause dans le menu ⋮ ou avec pulse.pause : aucune notification, et ce temps ne compte pas comme silence.",
		stock: "Stock de piles",
		stock_intro: "Indiquez combien de piles de rechange vous avez. Pulse les déduit à chaque changement de pile et vous prévient quand il faut en racheter. Les piles rechargeables ne sont pas comptées.",
		stock_none: "Non compté",
		stock_tap: "Touchez pour saisir votre stock",
		stock_ok: "Stock suffisant",
		stock_buy: "À racheter",
		stock_spare: "{count} en stock",
		stock_count: "Compter",
		stock_stop: "Ne plus compter",
		stock_reserve: "Réserve",
		stock_reserve_hint: "À garder après les changements des 8 prochaines semaines",
		stock_info: "{installed} dans les appareils · {need} nécessaires en 8 semaines",
		stock_devices: "Afficher les appareils avec {type}",
		stock_batteries_one: "1 pile",
		stock_batteries: "{count} piles",
		stock_to_buy: "En acheter {count}",
		stock_other: "Autre type",
		stock_add: "Ajouter",
		stock_fewer: "Moins",
		stock_more: "Plus",
		change_title: "Changement de pile",
		change_delete: "Supprimer cette entrée",
		change_delete_confirm: "Supprimer le changement de pile du {day} pour {name} ? Toutes les autres entrées restent telles quelles.",
		change_delete_go: "Supprimer",
		change_removed: "Entrée supprimée",
		change_moved: "Date corrigée",
		change_gone: "Cette entrée n’existe plus",
		changes_all: "Tout afficher ({count})",
		changes_hint: "Touchez une entrée pour corriger sa date ou la supprimer.",
		news_builtin_title: "Des signes de vie déjà présents",
		news_builtin_text: "Les réglages indiquent désormais pour combien d’appareils ZHA et Matter se portent garants eux-mêmes. Vous voyez ainsi qu’il n’y a rien à activer de ce côté.",
		news_batterylabel_title: "La pile dans la notification",
		news_batterylabel_text: "Les notifications de batterie indiquent maintenant la pile, par exemple « Salle de bain · 2× AAA · Batterie à 8 % ». {battery} fonctionne aussi dans vos propres textes.",
		news_zhaevents_title: "Les détecteurs de fuite ZHA restent calmes",
		news_zhaevents_text: "Les appareils à pile sur ZHA qui ne signalent que des événements ne sont plus affichés en panne tant que ZHA les entend encore.",
		news_often_title: "Une mauvaise nuit ne dure pas",
		news_often_text: "Un appareil qui avait décroché plusieurs fois en une nuit affichait « Décroche souvent » pendant une semaine. Désormais, cela prend fin dès qu’il fonctionne de nouveau de façon stable, par défaut après 24 heures. Vous pouvez le régler sous Notifications, Cas particuliers.",
		news_reachable_title: "Joignable ne veut pas dire muet",
		news_reachable_text: "Un appareil qui envoie rarement des données, comme une vanne Tado, semblait mort sur la page des appareils. La barre indique maintenant en violet pâle quand il était joignable. Les grands traits restent réservés aux vrais messages.",
		news_changes_title: "Corriger ou supprimer des changements de pile",
		news_changes_text: "Un changement enregistré au mauvais jour ou seulement pour tester ? Dans le détail de l’appareil, sous Changements de pile, touchez une entrée pour corriger sa date ou la supprimer. Toutes les autres entrées restent telles quelles.",
		news_nobattery_title: "Appareils sans pile",
		news_nobattery_text: "Une sirène ou un capteur alimenté par USB plutôt que par piles : réglez le type de pile sur « Pas de pile (USB ou secteur) ». Pulse continue de le surveiller et n’attend plus de niveau de pile.",
		news_recharge_title: "Les piles rechargeables ne comptent plus dans le stock",
		news_recharge_text: "Les piles rechargeables se rechargent, elles ne s’achètent pas : elles ne comptent plus dans le stock de piles ni dans la liste d’achats. Si vous utilisez des piles jetables dans IKEA PARASOLL, BADRING ou VALLHORN, choisissez la technologie Alcaline. Nouveau : la technologie « Accumulateur intégré », et toucher le nombre d’appareils montre où un type de pile est utilisé.",
		news_stock_title: "Stock de piles",
		news_stock_text: "Saisissez vos piles de rechange sous Aperçu > Stock de piles. Pulse les déduit à chaque changement, la liste de courses ne montre que ce qui manque, et tu es prévenu quand un type vient à manquer.",
		stock_add_type: "Ajouter un type",
		stock_pick: "Choisir",
		stock_other_type: "Autre …",
		sort_by: "Trier : {what}",
		sort_name: "Nom",
		sort_status: "État",
		sort_battery: "Niveau de pile",
		sort_last: "Dernier signal",
		filter_menu: "Filtrer",
		batch_menu_flags: "Marquer ou ignorer plusieurs",
		batch_title_flags: "Plusieurs appareils",
		batch_important: "Important",
		batch_watch: "Surveillé",
		batch_flags_hint: "Les appareils avec une étiquette Pulse dans Home Assistant n’apparaissent pas ici : l’étiquette décide pour eux.",
		batch_go_flags: "Modifier {count} appareils",
		batch_done_flags: "{count} appareils modifiés",
		mass_outage_title: "{count} appareils de {integration} silencieux en même temps",
		mass_outage_text: "Sans doute pas les appareils eux-mêmes, mais ce qui les relie : pont, coordinateur ou hub. Vérifiez-le d’abord.",
		why_title: "Pourquoi cet état ?",
		why_listens: "Pulse écoute {count} valeurs de cet appareil. Chaque vrai signal compte comme signe de vie.",
		why_listens_one: "Pulse écoute une valeur de cet appareil. Chaque vrai signal compte comme signe de vie.",
		why_exact: "Zigbee2MQTT horodate chaque message, les signaux sans nouvelle valeur comptent donc aussi.",
		why_via_yes: "{via} indique s’il est joignable. Il l’est en ce moment.",
		why_via_no: "{via} indique s’il est joignable. Il ne l’est pas en ce moment.",
		why_cloud: "Appareil cloud : le cloud l’interroge, seuls les vrais changements de valeur comptent donc, pas les interrogations.",
		why_silence_reachable: "Le silence ne compte pas tant qu’il est joignable : il n’a peut-être simplement rien à signaler.",
		why_silence_mains: "Appareil sur secteur : seul « indisponible » compte comme absent, pas le silence.",
		why_silence_rhythm: "Il se signale d’habitude {every}. Le silence compte dès qu’il dure nettement plus longtemps.",
		why_learning: "Pulse apprend encore à quelle fréquence il se signale. D’ici là, seul un long silence compte.",
		why_seasonal: "Saisonnier : s’il devient silencieux, Pulse demande s’il est en pause saisonnière.",
		cloud_switch: "Appareil cloud",
		cloud_switch_hint: "Seuls les changements de valeur comptent comme signes de vie, pas les interrogations du cloud. Pulse le règle lui-même pour les intégrations cloud connues.",
		pause_date_menu: "Mettre en pause jusqu’à une date …",
		pause_date_title: "Pause jusqu’à une date",
		pause_date_label: "Surveiller de nouveau le",
		pause_date_hint: "Aucune notification avant le début de ce jour, 30 jours au plus. Les messages retenus arrivent alors. Après une pause d’un jour ou plus, une notification vous indique que Pulse surveille de nouveau.",
		pause_date_go: "Mettre en pause",
		seasonal_areas_title: "Pièces saisonnières",
		seasonal_areas_hint: "Chaque appareil d’une pièce saisonnière est saisonnier, comme avec une étiquette saisonnière : s’il devient silencieux, Pulse demande s’il est en pause saisonnière.",
		seasonal_areas_none: "Il n’y a pas encore de pièces dans Home Assistant.",
		weekly_summary: "Bilan de la semaine",
		weekly_summary_hint: "Une fois par semaine, à l’heure du résumé quotidien : combien d’appareils sont au rythme habituel, lesquels ont besoin de vous, les changements de piles et ce qui arrive bientôt. Pas pendant une pause de Pulse.",
		weekly_day: "Jour",
		news_listtools_title: "Filtrer, trier, modifier plusieurs",
		news_listtools_text: "La liste des appareils filtre par état, importance ou pile et trie par nom, état, niveau de pile ou dernier signal. Marquez plusieurs appareils comme importants ou ignorez-les d’un coup.",
		news_holiday_title: "Maison de vacances et pause d’hiver",
		news_holiday_text: "Pause jusqu’à une date, avec une notification quand Pulse surveille de nouveau et un rappel chaque semaine pour une pause sans fin. Des pièces entières peuvent être saisonnières, et un bilan de la semaine peut arriver en notification.",
		news_why_title: "Pourquoi cet état ?",
		news_why_text: "Le détail de l’appareil explique ce que Pulse écoute et qui répond de l’appareil. Les appareils cloud se règlent à la main, les batteries Ring et Eufy comptent comme intégrées, et la vue d’ensemble signale quand de nombreux appareils d’un même pont deviennent silencieux en même temps.",
		group_type: "type de pile",
		group_model: "modèle d’appareil",
		sort_type: "Type de pile",
		sort_model: "Modèle d’appareil",
		sort_area: "Pièce",
		facet_maker: "Fabricant",
		facet_status: "Afficher",
		facet_any: "Tous",
		type_missing: "Type de pile non défini",
		maker_missing: "Fabricant inconnu",
		model_missing: "Modèle inconnu",
		filter_title: "Filtrer les appareils",
		filter_hint: "Les filtres se combinent. Chacun ne propose que ce que les autres laissent.",
		filter_reset: "Retirer tous les filtres",
		filter_reset_short: "Réinitialiser",
		filter_show: "Afficher {count} appareils",
		filter_show_one: "Afficher 1 appareil",
		filter_count: "{count} appareils sur {total}",
		collapse_all: "Tout replier",
		expand_all: "Tout déplier",
		picker_search: "Rechercher dans la liste",
		picker_none: "Rien ne correspond à « {query} »."
	},
	es: {
		title: "Pulse",
		subtitle: "Se da cuenta cuando un sensor con pila se queda en silencio – solo escucha y no gasta pila.",
		tab_overview: "Resumen",
		tab_devices: "Dispositivos",
		tab_notify: "Notificaciones",
		tab_options: "Ajustes",
		options_hl1: "{count} dispositivos",
		options_hl1_one: "Un dispositivo",
		options_hl2: "Pulse escucha.",
		options_sub: "Elige qué vigila Pulse y qué lee además.",
		options_sub_mains: "{mains} de ellos con corriente. Elige qué vigila Pulse y qué lee además.",
		options_watch: "Vigilar",
		close: "Cerrar",
		more: "Más",
		loading: "Cargando Pulse …",
		not_loaded: "Pulse aún no está configurado. Añade la integración en Ajustes → Dispositivos y servicios.",
		status_ok: "En ritmo",
		status_learning: "Aprendiendo",
		status_watch: "En observación",
		status_check: "Revisar",
		status_failed: "Sin respuesta",
		ignored: "No supervisado",
		batteries: "Pilas",
		nothing_due: "Nada pendiente",
		last_change: "Último cambio",
		zigbee: "Zigbee2MQTT",
		zigbee_hint: "Marca de tiempo en cada mensaje – sin gasto extra de pila.",
		zigbee_devices: "Dispositivos Zigbee",
		zigbee_sent: "Enviado a Zigbee2MQTT",
		recipients: "Destinatarios",
		quiet: "Horas de silencio",
		off: "Desactivado",
		replaced: "Pila cambiada",
		replaced_done: "Cambio registrado",
		later: "Recordar más tarde",
		later_24: "Recordar mañana",
		later_168: "Recordar en una semana",
		later_720: "Recordar en un mes",
		later_done_24: "Pulse te lo recordará mañana",
		later_done_168: "Pulse te lo recordará en una semana",
		later_done_720: "Pulse te lo recordará en un mes",
		snoozed_until: "Recordará {when}",
		details: "Detalles",
		ignore: "No supervisado",
		label_set: "Definido por la etiqueta de Home Assistant «{label}».",
		ignore_hint: "Pulse deja este dispositivo en paz.",
		ignored_done: "{name} ya no se supervisa",
		resume: "Volver a supervisar",
		undo: "Deshacer",
		search: "Buscar en {count} dispositivos",
		search_one: "Buscar en 1 dispositivo",
		group_by: "Agrupar por {what}",
		group_area: "área",
		group_status: "estado",
		group_none: "Sin agrupar",
		col_last: "Última señal",
		no_area: "Sin área",
		no_results: "Ningún dispositivo coincide con «{query}».",
		battery: "Pila",
		voltage: "Tensión",
		battery_type: "Tipo",
		battery_count: "Cantidad",
		chemistry: "Clase",
		chem_nimh: "Recargable (NiMH)",
		chem_alkaline: "Alcalina",
		chem_lithium: "Litio",
		chem_builtin: "Batería recargable integrada",
		stat_builtin: "Integrada",
		chem_none: "Sin pila (USB o corriente)",
		no_battery_note: "Sin pila: funciona por USB o con un adaptador de corriente. Pulse sigue comprobando si da señales y no espera ningún nivel de pila.",
		chem_unknown: "Desconocida",
		type_unknown: "Sin definir",
		replaced_history: "Cambios de pila",
		never_replaced: "Aún no hay cambios registrados",
		monitoring: "Supervisión",
		important: "Dispositivo importante",
		important_hint: "Límites más estrictos, «Revisar» llega al momento y, si quieres, los fallos como alertas críticas.",
		partner: "Dispositivo compañero",
		partner_hint: "Suelen activarse juntos, p. ej. cerradura y contacto de puerta. Si uno se queda en silencio, Pulse lo nota antes.",
		partner_gone: "Dispositivo eliminado",
		partner_none: "Ninguno",
		open_device: "Abrir página del dispositivo",
		just_now: "ahora mismo",
		minutes_ago: "hace {n} min",
		hours_ago: "hace {n} h",
		days_ago: "hace {n} días",
		day_ago: "ayer",
		every_minutes: "cada {n} min",
		every_hours: "cada {n} h",
		every_days: "cada {n} días",
		unknown: "—",
		reachable: "Accesible",
		today: "hoy",
		recipients_none: "No se encontró ningún móvil con la app de Home Assistant ni ningún servicio notify.",
		when: "Cuándo notificar",
		level_failed: "Sin respuesta",
		level_check: "Revisar",
		level_battery: "Pila casi agotada",
		level_now: "Al momento",
		level_daily: "A diario",
		level_off: "Desactivado",
		times: "Horarios",
		summary_time: "Resumen diario",
		quiet_from: "Desde",
		quiet_to: "Hasta",
		quiet_hint: "Las notificaciones durante las horas de silencio llegan después. Los fallos de dispositivos importantes siempre llegan, salvo si Pulse está en pausa.",
		special: "Casos especiales",
		critical: "Alertas críticas",
		critical_hint: "Sensores de fugas, detectores de humo, cerraduras – se saltan el modo silencio y la concentración",
		arrive: "Solo cuando haya alguien en casa",
		recovered: "Cuando un dispositivo vuelve",
		try_it: "Probar",
		test: "Enviar notificación de prueba",
		test_done: "Prueba enviada a {count} teléfono(s)",
		test_none: "Ningún destinatario seleccionado",
		summary_now: "Enviar resumen ahora",
		summary_sent: "Resumen enviado",
		summary_empty: "Ahora mismo no hay nada que resumir",
		show_welcome: "Mostrar bienvenida",
		open_integration: "Ajustes de la integración",
		news_sleepy_title: "Los dispositivos dormidos ya no cuentan como caídos",
		news_sleepy_text: "Algunas integraciones marcan como no disponible un sensor que solo despierta cada pocas horas. Mientras dé señales a su ritmo, ya no es un aviso.",
		news_ends_title: "Avisos de pila que terminan solos",
		news_ends_text: "«Falta el nivel de pila» desaparece al desactivar la entidad de la pila. Y tras «Pila cambiada», Pulse ya no espera una señal de dispositivos que no tienen nada que comunicar.",
		whats_new_title: "Novedades de Pulse {version}",
		welcome_rhythm_title: "Conoce cada ritmo",
		welcome_rhythm_text: "Pulse ya ha aprendido de los últimos 10 días con qué frecuencia da señales cada dispositivo.",
		welcome_listen_title: "Solo escucha",
		welcome_listen_text: "Nunca consulta un dispositivo. No gasta pila ni genera tráfico de radio.",
		welcome_notify_title: "Te avisa a tiempo",
		welcome_notify_text: "Lo importante al momento, lo demás una vez al día – con horas de silencio.",
		welcome_zigbee_title: "Señales de vida Zigbee",
		welcome_zigbee_text: "Deja que Zigbee2MQTT añada una marca de tiempo a cada mensaje.",
		continue: "Continuar",
		version: "Versión {version}",
		today_cap: "Hoy",
		yesterday_cap: "Ayer",
		builtin_title: "Señales de vida integradas",
		builtin_zha_hint: "ZHA marca un dispositivo con pilas como no disponible 6 h después de su último mensaje. Hasta entonces cuenta como accesible. No hay nada que activar.",
		builtin_matter_hint: "Matter informa por sí mismo si un dispositivo es accesible. No hay nada que activar.",
		zigbee_active: "Activo",
		zigbee_requested: "Solicitado",
		zigbee_confirm_title: "¿Activar las señales de vida Zigbee?",
		zigbee_confirm_text: "Pulse activa «last_seen» y «availability» en Zigbee2MQTT. Así Pulse también detecta señales sin valor nuevo y nota antes los cortes de radio.",
		zigbee_confirm_side: "Los dispositivos Zigbee que se queden en silencio aparecerán como no disponibles en Home Assistant. Los dispositivos con pila no envían nada extra. Puedes deshacerlo cuando quieras en los ajustes de Zigbee2MQTT.",
		zigbee_confirm_go: "Activar",
		cancel: "Cancelar",
		level_unreliable: "Recargable – el porcentaje dice poco, Pulse vigila el ritmo",
		replaced_undone: "Cambio eliminado",
		filter_clear: "Quitar filtro",
		filter_label: "Solo: {what}",
		whats_new_all: "Todas las novedades",
		replaced_now: "Registrar cambio de pila",
		battery_none_low: "Ninguna baja",
		battery_low_one: "1 baja",
		battery_low_many: "{count} bajas",
		hero_all: "Los {count} dispositivos",
		hero_some: "{ok} de {total} dispositivos",
		hero_some_short: "{ok} de {total}",
		hero_beat: "están en ritmo.",
		hero_beat_short: "en ritmo.",
		hero_one: "Tu único dispositivo",
		hero_beat_one: "está en ritmo.",
		hero_beat_off: "está en silencio.",
		hero_learn1: "Pulse",
		hero_learn2: "está aprendiendo.",
		hero_none1: "Aún no hay",
		hero_none2: "dispositivos con pila.",
		sent_silent_for: "{name} lleva {span} en silencio.",
		sent_silent_since: "{name} está en silencio desde {day}.",
		sent_battery: "{name} pronto necesitará una pila nueva.",
		sent_battery_low: "{name} necesita una pila nueva.",
		sent_unavailable: "{name} no está disponible.",
		sent_unavailable_often: "{name} se desconecta a menudo.",
		sent_partner: "{name} está en silencio mientras {partner} está activo.",
		sent_other: "{name}: {reason}",
		sent_more: "Y {count} más.",
		sent_all_good: "Todos los dispositivos dan señales como siempre.",
		sent_learning: "Pulse está aprendiendo con qué frecuencia da señales cada dispositivo.",
		span_minutes: "{n} minutos",
		span_hours: "{n} horas",
		span_hour: "1 hora",
		span_days: "{n} días",
		span_day: "1 día",
		yesterday: "ayer",
		flag_silent: "En silencio desde hace {span}",
		flag_gone: "No disponible desde hace {span}",
		group_need: "Te necesitan",
		group_watch: "En observación",
		group_rhythm: "En ritmo",
		group_learning: "Aprendiendo",
		monitor_head: "{count} dispositivos · 7 días",
		monitor_head_one: "1 dispositivo · 7 días",
		day_title: "Tu día con Pulse",
		day_to: "Para {names}",
		day_nobody: "Aún sin destinatario",
		status_battery: "Pila {level} %",
		new_battery: "Pila nueva",
		dh_silent: "En silencio desde hace {span}.",
		dh_unavailable: "No disponible.",
		dh_unavailable_for: "No disponible desde hace {span}.",
		dh_unavailable_often: "Se desconecta a menudo.",
		dh_partner: "En silencio, compañero activo.",
		dh_battery: "Pila al {level} %.",
		dh_learning: "Aún aprendiendo.",
		dh_ok: "En ritmo.",
		dh_ignored: "No supervisado.",
		dh_watch: "Inusualmente callado.",
		detail_every: "Suele dar señales {every}. Última señal {when}.",
		heartbeat_title: "Latidos",
		heartbeat_days: "{days} días",
		heartbeat_range: "Periodo",
		heartbeat_reach_legend: "Pálido = accesible, sin señales",
		heartbeat_hatch_legend: "Rayado = sin datos",
		times_title: "Horas de las señales",
		times_day: "{day}, señales: {count}",
		times_none: "No hay señales este día.",
		times_note: "Las señales con menos de {minutes} minutos de diferencia cuentan como una.",
		times_prev: "Día anterior",
		times_next: "Día siguiente",
		heartbeat_legend: "Marca = señal · más alta = varias",
		with_partner: "Con dispositivo compañero",
		partner_quiet: "{partner} sigue dando señales – solo {name} está en silencio.",
		partner_both: "Ambos dan señales como siempre.",
		stat_changed: "Cambiada",
		welcome_head1: "Pulse",
		welcome_head2: "escucha.",
		welcome_lead: "Cada dispositivo con pila tiene un ritmo. Pulse lo conoce – y nota cuando se salta un latido.",
		ignored_count: "{count} no supervisados",
		show_list: "Mostrar lista",
		device_settings: "Ajustes",
		no_data_legend: "Sin datos – Pulse no estaba en marcha",
		stat_rechargeable: "Recargable · aproximado",
		set_head: "Pulse te informa a las {time}.",
		set_quiet: "Silencio {start}–{end}.",
		set_no_quiet: "Sin horas de silencio.",
		set_failed: "dispositivos sin respuesta",
		set_check: "«Revisar»",
		set_battery: "pilas",
		set_group: "{names} {level}",
		set_level_now: "al momento",
		set_level_daily: "en el resumen",
		set_level_off: "nunca",
		unit_volt: "{value} V",
		unit_millivolt: "{value} mV",
		unit_percent: "{value} %",
		battery_flag_low: "Baja",
		battery_flag_ok: "OK",
		battery_count_type: "{count} × {type}",
		hour_label: "{h}:00",
		filter_empty: "Ningún dispositivo en este filtro.",
		heartbeat_aria: "{count} señales en {days} días",
		replaced_undo_failed: "No se pudo deshacer el cambio",
		more_for: "Más sobre {name}",
		z2m_base: "Tema de Zigbee2MQTT",
		z2m_base_hint: "Tema base de MQTT, por defecto zigbee2mqtt. Cámbialo solo si tu Zigbee2MQTT usa otro.",
		z2m_base_invalid: "Tema no válido: no vacío, sin # ni +, sin barra al principio ni al final.",
		on: "Activado",
		advanced: "Tema base",
		snooze_cancel: "Cancelar recordatorio",
		snooze_cancelled: "Recordatorio cancelado",
		read_only: "Solo los administradores pueden hacer cambios.",
		levels_hint: "Sin respuesta: en silencio mucho más tiempo de lo habitual o no disponible. Revisar: inusualmente callado o pila por debajo del 10 %. «En observación» se queda en el panel.",
		recipients_hint: "Los móviles nuevos se añaden solos hasta que cambies algo aquí. Otros servicios como Telegram, correo o grupos solo reciben avisos cuando los activas.",
		recovered_hint: "También los cambios de pila detectados.",
		arrive_hint: "Las notificaciones esperan hasta que una de las personas elegidas esté en casa. Se aplica a todos los destinatarios.",
		persons_none: "No se encontró ninguna persona en Home Assistant.",
		learning_hint: "Aún aprendiendo: necesita unas 7 señales para conocer el ritmo. Un dispositivo que solo da señales al usarse tarda más.",
		learning_one: "Pulse aún está conociendo 1 dispositivo.",
		learning_many: "Pulse aún está conociendo {count} dispositivos.",
		pill_learning: "Aprendiendo",
		pill_waiting: "Esperando",
		status_waiting: "Esperando",
		dh_waiting: "Esperando la primera señal.",
		sent_waiting: "{name} espera su primera señal tras el cambio de pila.",
		day_line_summary: "Resumen {time}",
		day_line_quiet: "Silencio de {start} a {end}",
		day_line_no_quiet: "Sin horas de silencio",
		hero_need1: "{count} dispositivos",
		hero_need1_one: "Un dispositivo",
		hero_need: "te necesitan.",
		hero_need_one: "te necesita.",
		hero_sub: "{ok} de {total} en ritmo.",
		sent_strays_since: "{name} apenas da señales desde {day}, la última {last}.",
		sent_strays_for: "{name} apenas da señales desde hace {span}, la última {last}.",
		sent_startup: "{name} no ha dado señales desde el reinicio.",
		sent_pause: "{name} no ha dado señales desde la pausa.",
		sent_radio_only: "{name} emite, pero no envía valores.",
		sent_battery_missing: "{name} ya no informa de su nivel de pila.",
		flag_strays: "Casi nada desde hace {span}",
		status_cloud: "Nube en silencio",
		dh_strays: "Casi nada desde hace {span}.",
		dh_cloud: "La nube no responde.",
		dh_startup: "Sin señales desde el reinicio.",
		dh_pause: "Sin señales desde la pausa.",
		dh_radio_only: "Emite, sin valores.",
		dh_battery_missing: "Falta el nivel de pila.",
		forecast_too_short: "Aún no se ha observado lo suficiente para una previsión",
		forecast_flat: "El porcentaje apenas cambia – aún sin previsión",
		forecast_coarse: "Solo informa en pasos gruesos – sin previsión",
		forecast_untrusted: "El porcentaje de un recargable dice demasiado poco – sin previsión",
		forecast_noisy: "Los valores varían demasiado – sin previsión",
		forecast_days: "Solo le quedan unos días",
		forecast_weeks: "Durará unas {lo}–{hi} semanas más",
		forecast_months: "Durará unos {lo}–{hi} meses más",
		forecast_years: "Durará unos {lo}–{hi} años más",
		due_line: "Por cambiar en las próximas 8 semanas: {items}",
		battery_due_many: "{count} por cambiar pronto",
		battery_due_one: "1 por cambiar pronto",
		cloud_outage_one: "La nube de {name} no responde – 1 dispositivo afectado",
		cloud_outage_many: "La nube de {name} no responde – {count} dispositivos afectados",
		cloud_device: "Dispositivo en la nube",
		important_badge: "Importante",
		mark_important: "Marcar como importante",
		unmark_important: "Ya no es importante",
		important_devices: "Dispositivos importantes",
		important_unreachable: "Dispositivo importante no disponible",
		after_minutes: "tras {n} min",
		often_calm: "No disponible a menudo termina",
		often_calm_after: "tras {n} h estable",
		often_calm_week: "tras 7 días",
		filter_important: "Importantes",
		filter_battery: "Pila",
		ignore_action: "Dejar de supervisar",
		no_devices: "Aún no se han encontrado dispositivos con pila.",
		connection_lost: "Conexión perdida – Pulse muestra el último estado y se está reconectando.",
		heartbeat_failed: "No se pudieron cargar los latidos.",
		reload: "Recargar",
		search_label: "Buscar dispositivos",
		health_title: "Contador de radio",
		health_hint: "Detecta dispositivos que emiten pero ya no envían valores.",
		health_confirm_title: "¿Activar el contador de radio?",
		health_confirm_text: "Pulse activa la comprobación de estado (health) en Zigbee2MQTT. Zigbee2MQTT cuenta entonces cuántas veces emite cada dispositivo – así Pulse detecta dispositivos que siguen emitiendo pero ya no envían valores.",
		health_confirm_side: "Los dispositivos con pila no envían nada extra. Puedes desactivarlo cuando quieras en los ajustes de Zigbee2MQTT.",
		partner_suggest: "Sugerencia: {name}",
		partner_suggest_why: "a menudo activos juntos",
		partner_accept: "Usar",
		partner_dismiss: "Descartar",
		new_forecast_title: "Previsión de pilas",
		new_forecast_text: "Cada dispositivo muestra más o menos cuánto le durará la pila. El resumen indica qué pilas tocará cambiar en las próximas semanas.",
		new_hero_title: "Primero los problemas",
		new_hero_text: "Cuando un dispositivo te necesita, el titular lo dice. Los dispositivos importantes llevan una estrella.",
		new_radio_title: "Emite, sin valores",
		new_radio_text: "Con el contador de radio de Zigbee2MQTT, Pulse nota cuando un dispositivo sigue emitiendo pero ya no mide nada.",
		new_cloud_title: "Calma en las caídas de la nube",
		new_cloud_text: "Si una nube deja de responder, recibes un solo resumen en lugar de muchas alertas. Además, Pulse sugiere dispositivos compañeros adecuados.",
		new_calver_title: "Nuevos números de versión",
		new_calver_text: "A partir de ahora las versiones se leen año.mes.versión: 26.10.4 es la cuarta versión de octubre de 2026. El salto desde 1.1.0 es intencionado – las actualizaciones se detectan como siempre.",
		due_untyped: "tipo desconocido: {names}",
		beta: "Beta",
		mains_beta: "Supervisar dispositivos conectados a la red",
		mains_beta_hint: "También dispositivos con corriente: lámparas, enchufes, persianas, termostatos … de cualquier integración. Pulse avisa cuando uno ya no está disponible o se calla aunque suele informar con regularidad. Los dispositivos que a menudo desaparecen solos (reposo, apagados) los aprende y no avisa.",
		mains_devices: "Dispositivos conectados a la red",
		filter_mains: "Conectados a la red",
		mains_chip: "Red",
		mains_note: "Alimentado por la red eléctrica, sin pila. Pulse vigila si está disponible y, si da señales con regularidad, si se queda en silencio.",
		texts: "Textos",
		texts_hint: "Tus propios títulos y textos para las notificaciones de un dispositivo. Los resúmenes no cambian.",
		tpl_failed: "Sin respuesta",
		tpl_check: "Revisar",
		tpl_battery: "Pila",
		tpl_recovered: "De vuelta",
		tpl_default: "Predeterminado",
		tpl_custom: "Personalizado",
		tpl_title_field: "Título",
		tpl_message_field: "Texto",
		tpl_vars: "Variables",
		tpl_vars_hint: "Toca para insertar. {area} queda vacío si la habitación ya está en el nombre; los valores vacíos desaparecen con su «·».",
		tpl_preview: "Vista previa",
		tpl_reset: "Usar predeterminado",
		tpl_save: "Guardar",
		new_unreachable_title: "Dispositivos importantes antes",
		new_unreachable_text: "Cuánto tiempo puede estar no disponible un dispositivo importante antes de que Pulse diga «Revisar»: elígelo en Ajustes › Casos especiales: 2, 5, 10 o 20 minutos.",
		new_often_title: "¿Va a peor? Pulse lo nota",
		new_often_text: "Si un dispositivo de red se desconecta de pronto mucho más que la semana anterior, Pulse ya no lo toma por costumbre: muestra «Se desconecta a menudo» y avisa de nuevo de un corte a las dos horas.",
		new_rename_title: "Renombrar ya no es señal de vida",
		new_rename_text: "Renombrar un dispositivo o cambiar el nombre, icono, área, unidad o ID de una entidad ya no cuenta como aviso. Un sensor callado desde hace días sigue callado tras renombrarlo, también después de reiniciar.",
		new_snooze_title: "Recordar más tarde",
		new_snooze_text: "«Recordar más tarde» ahora ofrece mañana, en una semana o en un mes. Las notificaciones también tienen «Recordar en una semana».",
		new_local_title: "Más dispositivos por sí solos",
		new_local_text: "Los asistentes de voz con ESPHome como el Home Assistant Voice PE y los coordinadores SMLIGHT ahora se vigilan por sí solos. Un coordinador por wifi ya no cuenta como desaparecido solo porque su Ethernet esté apagado.",
		new_mains_title: "Los dispositivos a la red ya están activos",
		new_mains_text: "Pulse ahora también vigila lámparas, enchufes e interruptores conectados a la red, de cualquier integración. Aprende los que suelen estar apagados. Desactívalo en Ajustes.",
		new_layout_title: "Más claro",
		new_layout_text: "Las estancias destacan en las listas y Ajustes tiene su propia pestaña: los dispositivos con corriente y Zigbee2MQTT están ahora allí, Notificaciones solo trata de notificaciones.",
		new_texts_title: "Tus propias palabras",
		new_texts_text: "Cambia el título y el texto de cada notificación, con marcadores y vista previa.",
		new_labels_title: "Etiquetas en vez de clics",
		new_labels_text: "Basta con la etiqueta de HA pulse_important o pulse_ignore en un dispositivo. Las notificaciones ya indican el área.",
		new_languages_title: "Ocho idiomas",
		new_languages_text: "Pulse ahora también habla italiano, polaco y portugués, además de inglés, alemán, francés, español y neerlandés.",
		manual_title: "Añadidos a mano",
		manual_add: "Añadir dispositivo",
		manual_hint: "Cámaras, altavoces, robots aspiradores o cualquier otro dispositivo que Pulse no vigila por sí mismo. Pulse avisa cuando uno deja de estar accesible; que esté reproduciendo, en espera o apagado no cuenta. Funciona también con la vigilancia de dispositivos de red eléctrica desactivada.",
		manual_remove: "Quitar {name}",
		manual_added: "Ahora se vigila {name}.",
		manual_removed: "{name} ya no se vigila.",
		manual_search: "Buscar nombre, habitación o integración",
		manual_none: "Pulse ya vigila todos los dispositivos posibles.",
		manual_no_match: "Ningún dispositivo coincide.",
		manual_loading: "Cargando dispositivos …",
		manual_chip: "Añadido a mano",
		manual_note: "Añadido a mano. Pulse vigila que esté accesible y, si da señales con regularidad, que no se quede en silencio.",
		battery_entity: "Sensor de batería",
		battery_entity_none: "Ninguno",
		battery_entity_gone: "{name} (ya no existe)",
		battery_entity_hint: "Opcional: un sensor de este dispositivo que informa de su batería (tensión o porcentaje). Solo se muestra y no cambia nada: sin estado de batería ni detección de cambios de pilas.",
		new_manual_title: "Añade cualquier dispositivo",
		new_manual_text: "Cámaras, altavoces Echo, robots aspiradores o cualquier dispositivo de red: añádelos en Ajustes y Pulse avisará cuando uno deje de estar accesible.",
		batch_title_replaced: "Anotar cambio de pilas",
		batch_title_battery: "Pilas para varios dispositivos",
		batch_day: "Cambiadas el",
		batch_day_hint: "Elige el día en que realmente se cambiaron las pilas. Las señales desde entonces cuentan para las pilas nuevas.",
		batch_keep: "No cambiar",
		batch_settings_hint: "Solo se aplica lo que cambies aquí; lo demás se queda como está en cada dispositivo.",
		batch_devices: "Dispositivos · {count} elegidos",
		batch_search: "Buscar nombre, modelo o habitación",
		batch_all_model: "Todos los {model} (+{count})",
		batch_none: "Todavía no hay dispositivos con pilas.",
		batch_next: "Continuar ({count})",
		batch_back: "Atrás",
		batch_confirm_today: "Pilas nuevas hoy en:",
		batch_confirm_day: "Pilas nuevas el {day} en:",
		batch_go_replaced: "Anotar para {count}",
		batch_go_battery: "Aplicar a {count}",
		batch_done_replaced: "Cambio anotado para {count} dispositivos",
		batch_done_battery: "Pilas aplicadas a {count} dispositivos",
		batch_menu: "Varios",
		batch_menu_replaced: "Anotar una ronda de pilas…",
		batch_menu_battery: "Definir pilas de varios…",
		replaced_earlier: "Cambiadas otro día…",
		group_snoozed: "Pospuestos",
		group_off: "Apagados a propósito",
		status_powered_off: "Apagado",
		status_season_off: "Pausa de temporada",
		season_off: "Pausa de temporada",
		season_off_hint: "En silencio mientras está guardado. Pulse lo vigila de nuevo en cuanto dé señales.",
		season_off_done: "En pausa de temporada",
		season_on_done: "Vigilado de nuevo",
		power_switch: "Alimentado por",
		power_switch_hint: "Mientras este interruptor esté apagado, el dispositivo no falta",
		power_switch_none: "Ninguno",
		power_switch_intro: "El enchufe o interruptor del que depende este dispositivo. Mientras esté apagado, Pulse no espera nada del dispositivo y ese tiempo no cuenta para su ritmo.",
		power_switch_remove: "Sin interruptor",
		power_switch_done: "Interruptor vinculado",
		power_switch_removed: "Interruptor quitado",
		labels_title: "Etiquetas",
		labels_hint: "Ignorar: nunca vigilado, como pulse_ignore. De temporada: en silencio mientras está guardado; cuando vuelve a dar señales Pulse lo vigila, y cuando desaparece de nuevo confirmas «Pausa de temporada».",
		labels_none: "Crea etiquetas en Home Assistant (Ajustes, Áreas, etiquetas y zonas) y asígnalas a dispositivos; luego elige aquí qué significan para Pulse.",
		label_normal: "Normal",
		label_ignore: "Ignorar",
		label_seasonal: "De temporada",
		notes_import: "Completar desde Battery Notes",
		notes_import_hint: "Tipo, cantidad y último cambio para {count} dispositivos, solo donde Pulse aún no sabe nada",
		notes_overwrite: "Tomar todo de Battery Notes",
		notes_overwrite_hint: "También reemplaza tipos y cantidades ya definidos en Pulse",
		notes_follow: "Seguir los cambios de pilas",
		notes_follow_hint: "Un cambio anotado en Battery Notes también se anota en Pulse",
		notes_done: "Battery Notes: {types} tipos, {changes} cambios tomados",
		news_times_title: "Los latidos en detalle",
		news_times_text: "Toca un día en el calendario de latidos de un dispositivo para ver cuándo envió señales, o mira 14 días atrás en lugar de 7. Las marcas pálidas muestran cuándo estaba accesible sin nada que informar.",
		news_facets_title: "Tipo de pila, modelo y fabricante",
		news_facets_text: "Agrupa, ordena y filtra la lista de dispositivos por tipo de pila, modelo y más, y combínalo todo. La búsqueda también encuentra tipos de pila.",
		news_rhythmbar_title: "La barra de ritmo en el detalle",
		news_rhythmbar_text: "Un dispositivo muestra ahora la barra de color de la lista encima de su calendario de siete días, con los mismos colores.",
		news_batch_title: "Pilas para varios dispositivos",
		news_batch_text: "En Dispositivos, Pilas: anota una ronda completa de pilas con su fecha real, o define tipo y cantidad para todos los dispositivos iguales a la vez.",
		news_off_title: "Apagados a propósito",
		news_off_text: "Vincula el enchufe de un dispositivo o dale una etiqueta de temporada: mientras esté apagado, Pulse calla y deja ese tiempo fuera de su ritmo.",
		news_later_title: "Lo pospuesto queda aparte",
		news_later_text: "Un problema pospuesto ya no cuenta como «te necesita». Espera en su propia sección hasta que toque el recordatorio.",
		news_notes_title: "Funciona con Battery Notes",
		news_notes_text: "Toma tipos, cantidades y el último cambio de Battery Notes; los cambios anotados allí también llegan a Pulse.",
		news_card_title: "Una tarjeta para tus paneles",
		news_card_text: "Añade Pulse a cualquier panel: como mosaico, como resumen de los dispositivos que te necesitan o como lista de compra de pilas.",
		pause_1h: "Pausar 1 hora",
		pause_4h: "Pausar 4 horas",
		pause_open_menu: "Pausar hasta que reanude",
		pause_resume: "Reanudar Pulse",
		pause_done: "Pulse está en pausa",
		pause_resumed: "Pulse vuelve a escuchar",
		pause_until: "En pausa hasta {when}",
		pause_open: "En pausa hasta que reanudes",
		pause_text: "Sin avisos, ni siquiera críticos, y este tiempo no cuenta como silencio. Lo retenido se envía después, salvo que el dispositivo vuelva a estar bien.",
		news_pause_title: "Pausa para mantenimiento",
		news_pause_text: "¿Rehaces la red Zigbee o cambias el router de sitio? Pausa Pulse en el menú ⋮ o con pulse.pause: sin avisos, y ese tiempo no cuenta como silencio.",
		stock: "Reserva de pilas",
		stock_intro: "Indica cuántas pilas de repuesto tienes. Pulse las descuenta en cada cambio de pila y te avisa cuando toca comprar más. Las recargables no se cuentan.",
		stock_none: "Sin contar",
		stock_tap: "Toca para anotar tu reserva",
		stock_ok: "Reserva suficiente",
		stock_buy: "Comprar más",
		stock_spare: "{count} de reserva",
		stock_count: "Contar",
		stock_stop: "Dejar de contar",
		stock_reserve: "Mínimo",
		stock_reserve_hint: "Cuántas deben quedar tras los cambios de las próximas 8 semanas",
		stock_info: "{installed} en dispositivos · {need} necesarias en 8 semanas",
		stock_devices: "Mostrar dispositivos con {type}",
		stock_batteries_one: "1 pila",
		stock_batteries: "{count} pilas",
		stock_to_buy: "Comprar {count}",
		stock_other: "Otro tipo",
		stock_add: "Añadir",
		stock_fewer: "Menos",
		stock_more: "Más",
		change_title: "Cambio de pila",
		change_delete: "Eliminar esta entrada",
		change_delete_confirm: "¿Eliminar el cambio de pila del {day} de {name}? Las demás entradas se quedan como están.",
		change_delete_go: "Eliminar",
		change_removed: "Entrada eliminada",
		change_moved: "Fecha corregida",
		change_gone: "Esta entrada ya no existe",
		changes_all: "Mostrar las {count}",
		changes_hint: "Toca una entrada para corregir su fecha o eliminarla.",
		news_builtin_title: "Señales de vida que ya existen",
		news_builtin_text: "Los ajustes muestran ahora de cuántos dispositivos responden ZHA y Matter por sí mismos, para que veas que ahí no hay nada que activar.",
		news_batterylabel_title: "La pila en el aviso",
		news_batterylabel_text: "Los avisos de batería indican ahora la pila, por ejemplo «Baño · 2× AAA · Batería al 8 %». {battery} también funciona en tus propios textos.",
		news_zhaevents_title: "Los sensores de fugas en ZHA siguen tranquilos",
		news_zhaevents_text: "Los dispositivos con pila en ZHA que solo informan de eventos ya no aparecen como caídos mientras ZHA aún los oye.",
		news_often_title: "Una mala noche no es para siempre",
		news_often_text: "Un dispositivo que se desconectó varias veces en una noche mostraba \"No disponible a menudo\" durante una semana. Ahora termina cuando vuelve a funcionar estable, por defecto tras 24 horas. Se ajusta en Notificaciones, Casos especiales.",
		news_reachable_title: "Los dispositivos accesibles ya no parecen muertos",
		news_reachable_text: "Un dispositivo que rara vez informa, como una válvula Tado, parecía muerto en la página de dispositivos. La barra muestra ahora en violeta pálido cuándo estaba accesible. Las barras altas siguen siendo solo informes reales.",
		news_changes_title: "Corregir o eliminar cambios de pila",
		news_changes_text: "¿Registraste un cambio en el día equivocado o solo para probar? En el detalle del dispositivo, en Cambios de pila, toca una entrada para corregir su fecha o eliminarla. Las demás entradas se quedan como están.",
		news_nobattery_title: "Dispositivos sin pila",
		news_nobattery_text: "Una sirena o un sensor que funciona por USB en lugar de pilas: pon el tipo de pila en «Sin pila (USB o corriente)». Pulse lo sigue vigilando y ya no espera un nivel de pila.",
		news_recharge_title: "Las recargables no cuentan en las existencias",
		news_recharge_text: "Las pilas recargables se cargan, no se compran: ya no cuentan en las existencias ni en la lista de la compra. Si usas pilas desechables en IKEA PARASOLL, BADRING o VALLHORN, pon la clase en Alcalina. Nuevo: la clase «Batería recargable integrada», y al tocar el número de dispositivos ves dónde se usa cada tipo.",
		news_stock_title: "Reserva de pilas",
		news_stock_text: "Anota tus pilas de repuesto en Resumen > Reserva de pilas. Pulse las descuenta en cada cambio, la lista de compra solo muestra lo que falta y te avisa cuando un tipo escasea.",
		stock_add_type: "Añadir un tipo",
		stock_pick: "Elegir",
		stock_other_type: "Otro …",
		sort_by: "Ordenar: {what}",
		sort_name: "Nombre",
		sort_status: "Estado",
		sort_battery: "Nivel de pila",
		sort_last: "Último aviso",
		filter_menu: "Filtrar",
		batch_menu_flags: "Marcar o ignorar varios",
		batch_title_flags: "Varios dispositivos",
		batch_important: "Importante",
		batch_watch: "Vigilado",
		batch_flags_hint: "Los dispositivos con una etiqueta de Pulse en Home Assistant no aparecen aquí: la etiqueta decide por ellos.",
		batch_go_flags: "Cambiar {count} dispositivos",
		batch_done_flags: "{count} dispositivos cambiados",
		mass_outage_title: "{count} dispositivos de {integration} en silencio a la vez",
		mass_outage_text: "Probablemente no son los dispositivos, sino lo que los conecta: un puente, coordinador o hub. Revísalo primero.",
		why_title: "¿Por qué este estado?",
		why_listens: "Pulse escucha {count} valores de este dispositivo. Cada aviso real cuenta como señal de vida.",
		why_listens_one: "Pulse escucha un valor de este dispositivo. Cada aviso real cuenta como señal de vida.",
		why_exact: "Zigbee2MQTT pone hora a cada mensaje, así que también cuentan los avisos sin valor nuevo.",
		why_via_yes: "{via} indica si es accesible. Ahora mismo lo es.",
		why_via_no: "{via} indica si es accesible. Ahora mismo no lo es.",
		why_cloud: "Dispositivo en la nube: la nube lo consulta, así que solo cuentan los cambios reales de valor, no las consultas.",
		why_silence_reachable: "El silencio no cuenta mientras sea accesible: quizá simplemente no tenga nada que avisar.",
		why_silence_mains: "Dispositivo de red eléctrica: solo «no disponible» cuenta como ausente, el silencio no.",
		why_silence_rhythm: "Suele dar señal {every}. El silencio cuenta en cuanto dura claramente más.",
		why_learning: "Pulse aún está aprendiendo cada cuánto da señal. Hasta entonces solo cuenta un silencio largo.",
		why_seasonal: "De temporada: si se queda en silencio, Pulse pregunta si está en pausa de temporada.",
		cloud_switch: "Dispositivo en la nube",
		cloud_switch_hint: "Solo los cambios de valor cuentan como señales de vida, no las consultas de la nube. Pulse lo ajusta solo en las integraciones de nube conocidas.",
		pause_date_menu: "Pausar hasta una fecha …",
		pause_date_title: "Pausar hasta una fecha",
		pause_date_label: "Vigilar de nuevo el",
		pause_date_hint: "Ningún aviso hasta que empiece ese día, como máximo 30 días. Entonces llega lo retenido. Tras una pausa de un día o más recibes un aviso de que Pulse vuelve a vigilar.",
		pause_date_go: "Pausar",
		seasonal_areas_title: "Áreas de temporada",
		seasonal_areas_hint: "Cada dispositivo de un área de temporada es de temporada, como con una etiqueta de temporada: si se queda en silencio, Pulse pregunta si está en pausa de temporada.",
		seasonal_areas_none: "Todavía no hay áreas en Home Assistant.",
		weekly_summary: "Resumen semanal",
		weekly_summary_hint: "Una vez por semana, a la hora del resumen diario: cuántos dispositivos van a su ritmo, cuáles te necesitan, los cambios de pila y lo que toca pronto. No mientras Pulse esté en pausa.",
		weekly_day: "Día",
		news_listtools_title: "Filtrar, ordenar, cambiar varios",
		news_listtools_text: "La lista de dispositivos filtra por estado, importancia o pila y ordena por nombre, estado, nivel de pila o último aviso. Marca varios dispositivos como importantes o ignóralos de una vez.",
		news_holiday_title: "Casa de vacaciones y pausa de invierno",
		news_holiday_text: "Pausa hasta una fecha, con un aviso cuando Pulse vuelve a vigilar y un recordatorio semanal para una pausa sin fin. Áreas enteras pueden ser de temporada, y un resumen semanal puede llegar como aviso.",
		news_why_title: "¿Por qué este estado?",
		news_why_text: "El detalle del dispositivo explica qué escucha Pulse y quién responde por el dispositivo. Los dispositivos en la nube se pueden fijar a mano, las baterías de Ring y Eufy cuentan como integradas y la vista general avisa cuando muchos dispositivos de un mismo puente se quedan en silencio a la vez.",
		group_type: "tipo de pila",
		group_model: "modelo de dispositivo",
		sort_type: "Tipo de pila",
		sort_model: "Modelo de dispositivo",
		sort_area: "Área",
		facet_maker: "Fabricante",
		facet_status: "Mostrar",
		facet_any: "Todos",
		type_missing: "Tipo de pila sin definir",
		maker_missing: "Fabricante desconocido",
		model_missing: "Modelo desconocido",
		filter_title: "Filtrar dispositivos",
		filter_hint: "Los filtros se combinan. Cada uno solo ofrece lo que dejan los demás.",
		filter_reset: "Quitar todos los filtros",
		filter_reset_short: "Restablecer",
		filter_show: "Mostrar {count} dispositivos",
		filter_show_one: "Mostrar 1 dispositivo",
		filter_count: "{count} de {total} dispositivos",
		collapse_all: "Contraer todo",
		expand_all: "Expandir todo",
		picker_search: "Buscar en la lista",
		picker_none: "Nada coincide con «{query}»."
	},
	nl: {
		title: "Pulse",
		subtitle: "Merkt het als een batterijsensor stil wordt – luistert alleen en kost geen batterij.",
		tab_overview: "Overzicht",
		tab_devices: "Apparaten",
		tab_notify: "Meldingen",
		tab_options: "Instellingen",
		options_hl1: "{count} apparaten",
		options_hl1_one: "Eén apparaat",
		options_hl2: "Pulse luistert.",
		options_sub: "Kies wat Pulse in de gaten houdt en wat het daarnaast leest.",
		options_sub_mains: "Daarvan {mains} op netstroom. Kies wat Pulse in de gaten houdt en wat het daarnaast leest.",
		options_watch: "In de gaten houden",
		close: "Sluiten",
		more: "Meer",
		loading: "Pulse laden …",
		not_loaded: "Pulse is nog niet ingesteld. Voeg de integratie toe via Instellingen → Apparaten & diensten.",
		status_ok: "In ritme",
		status_learning: "Leert",
		status_watch: "In de gaten",
		status_check: "Controleren",
		status_failed: "Uitgevallen",
		ignored: "Niet bewaakt",
		batteries: "Batterijen",
		nothing_due: "Niets aan de beurt",
		last_change: "Laatst vervangen",
		zigbee: "Zigbee2MQTT",
		zigbee_hint: "Tijdstempel bij elk bericht – zonder extra verbruik.",
		zigbee_devices: "Zigbee-apparaten",
		zigbee_sent: "Naar Zigbee2MQTT gestuurd",
		recipients: "Ontvangers",
		quiet: "Rusttijd",
		off: "Uit",
		replaced: "Batterij vervangen",
		replaced_done: "Wissel genoteerd",
		later: "Later herinneren",
		later_24: "Morgen herinneren",
		later_168: "Over een week herinneren",
		later_720: "Over een maand herinneren",
		later_done_24: "Pulse herinnert je morgen",
		later_done_168: "Pulse herinnert je over een week",
		later_done_720: "Pulse herinnert je over een maand",
		snoozed_until: "Herinnert {when}",
		details: "Details",
		ignore: "Niet bewaakt",
		label_set: "Ingesteld via het Home Assistant-label ‘{label}’.",
		ignore_hint: "Pulse laat dit apparaat met rust.",
		ignored_done: "{name} wordt niet meer bewaakt",
		resume: "Weer bewaken",
		undo: "Ongedaan maken",
		search: "{count} apparaten doorzoeken",
		search_one: "1 apparaat doorzoeken",
		group_by: "Groeperen op {what}",
		group_area: "ruimte",
		group_status: "status",
		group_none: "Niet gegroepeerd",
		col_last: "Laatste melding",
		no_area: "Geen ruimte",
		no_results: "Geen apparaat komt overeen met ‘{query}’.",
		battery: "Batterij",
		voltage: "Spanning",
		battery_type: "Type",
		battery_count: "Aantal",
		chemistry: "Soort",
		chem_nimh: "Oplaadbaar (NiMH)",
		chem_alkaline: "Alkaline",
		chem_lithium: "Lithium",
		chem_builtin: "Ingebouwde accu",
		stat_builtin: "Ingebouwd",
		chem_none: "Geen batterij (USB of netstroom)",
		no_battery_note: "Zonder batterij: werkt via USB of een adapter. Pulse blijft letten op zijn meldingen en verwacht geen batterijniveau.",
		chem_unknown: "Onbekend",
		type_unknown: "Niet ingesteld",
		replaced_history: "Batterijwissels",
		never_replaced: "Nog geen wissel genoteerd",
		monitoring: "Bewaking",
		important: "Belangrijk apparaat",
		important_hint: "Strengere grenzen, ‘Controleren’ komt meteen, uitval desgewenst als kritieke melding.",
		partner: "Partnerapparaat",
		partner_hint: "Gaan meestal samen af, bijv. slot en deurcontact. Valt er een stil, dan merkt Pulse het eerder.",
		partner_gone: "Apparaat verwijderd",
		partner_none: "Geen",
		open_device: "Apparaatpagina openen",
		just_now: "zojuist",
		minutes_ago: "{n} min geleden",
		hours_ago: "{n} u geleden",
		days_ago: "{n} dagen geleden",
		day_ago: "gisteren",
		every_minutes: "elke {n} min",
		every_hours: "elke {n} u",
		every_days: "elke {n} dagen",
		unknown: "—",
		reachable: "Bereikbaar",
		today: "vandaag",
		recipients_none: "Geen telefoon met de Home Assistant-app en geen notify-dienst gevonden.",
		when: "Wanneer melden",
		level_failed: "Uitgevallen",
		level_check: "Controleren",
		level_battery: "Batterij bijna leeg",
		level_now: "Meteen",
		level_daily: "Dagelijks",
		level_off: "Uit",
		times: "Tijden",
		summary_time: "Dagelijkse samenvatting",
		quiet_from: "Van",
		quiet_to: "Tot",
		quiet_hint: "Meldingen tijdens de rusttijd komen daarna. Uitval van belangrijke apparaten komt altijd door, behalve als Pulse gepauzeerd is.",
		special: "Bijzondere gevallen",
		critical: "Kritieke meldingen",
		critical_hint: "Lekdetectoren, rookmelders, sloten – doorbreken stille modus en focus",
		arrive: "Pas als er iemand thuis is",
		recovered: "Als een apparaat terug is",
		try_it: "Uitproberen",
		test: "Testmelding sturen",
		test_done: "Test naar {count} telefoon(s) gestuurd",
		test_none: "Geen ontvanger gekozen",
		summary_now: "Samenvatting nu sturen",
		summary_sent: "Samenvatting gestuurd",
		summary_empty: "Er is nu niets om samen te vatten",
		show_welcome: "Welkom tonen",
		open_integration: "Integratie-instellingen",
		news_sleepy_title: "Slapende apparaten gelden niet meer als uitgevallen",
		news_sleepy_text: "Sommige integraties tonen een sensor die maar om de paar uur wakker wordt tussendoor als niet beschikbaar. Zolang hij zich in zijn ritme meldt, is dat geen bevinding meer.",
		news_ends_title: "Batterijmeldingen die vanzelf eindigen",
		news_ends_text: "‘Batterijwaarde ontbreekt’ verdwijnt wanneer de batterij-entiteit wordt uitgeschakeld. En na ‘Batterij vervangen’ wacht Pulse niet meer op een melding van apparaten die niets te melden hebben.",
		whats_new_title: "Nieuw in Pulse {version}",
		welcome_rhythm_title: "Kent elk ritme",
		welcome_rhythm_text: "Hoe vaak elk apparaat zich meldt, heeft Pulse al geleerd uit de laatste 10 dagen.",
		welcome_listen_title: "Luistert alleen",
		welcome_listen_text: "Pulse vraagt nooit een apparaat uit. Dat kost geen batterij en geen radioverkeer.",
		welcome_notify_title: "Laat het op tijd weten",
		welcome_notify_text: "Belangrijke dingen meteen, de rest eens per dag – met rusttijd.",
		welcome_zigbee_title: "Zigbee-levenstekens",
		welcome_zigbee_text: "Laat Zigbee2MQTT een tijdstempel aan elk bericht toevoegen.",
		continue: "Doorgaan",
		version: "Versie {version}",
		today_cap: "Vandaag",
		yesterday_cap: "Gisteren",
		builtin_title: "Ingebouwde levenstekens",
		builtin_zha_hint: "ZHA meldt een batterijapparaat 6 uur na het laatste bericht als niet beschikbaar. Tot dan telt het als bereikbaar. Niets in te schakelen.",
		builtin_matter_hint: "Matter meldt zelf of een apparaat bereikbaar is. Niets in te schakelen.",
		zigbee_active: "Actief",
		zigbee_requested: "Aangevraagd",
		zigbee_confirm_title: "Zigbee-levenstekens inschakelen?",
		zigbee_confirm_text: "Pulse schakelt ‘last_seen’ en ‘availability’ in Zigbee2MQTT in. Zo merkt Pulse ook meldingen zonder nieuwe waarde op en ziet het radio-onderbrekingen sneller.",
		zigbee_confirm_side: "Stil geworden Zigbee-apparaten verschijnen in Home Assistant dan als niet beschikbaar. Batterijapparaten sturen daardoor niets extra. Je kunt dit altijd terugzetten in de instellingen van Zigbee2MQTT.",
		zigbee_confirm_go: "Inschakelen",
		cancel: "Annuleren",
		level_unreliable: "Oplaadbaar – percentage zegt weinig, Pulse let op het ritme",
		replaced_undone: "Wissel verwijderd",
		filter_clear: "Filter wissen",
		filter_label: "Alleen: {what}",
		whats_new_all: "Alle nieuwigheden",
		replaced_now: "Batterijwissel noteren",
		battery_none_low: "Geen zwak",
		battery_low_one: "1 zwak",
		battery_low_many: "{count} zwak",
		hero_all: "Alle {count} apparaten",
		hero_some: "{ok} van {total} apparaten",
		hero_some_short: "{ok} van {total}",
		hero_beat: "zijn in ritme.",
		hero_beat_short: "in ritme.",
		hero_one: "Je enige apparaat",
		hero_beat_one: "is in ritme.",
		hero_beat_off: "is stil.",
		hero_learn1: "Pulse",
		hero_learn2: "leert nog.",
		hero_none1: "Nog geen",
		hero_none2: "batterijapparaten.",
		sent_silent_for: "{name} is al {span} stil.",
		sent_silent_since: "{name} is sinds {day} stil.",
		sent_battery: "{name} heeft binnenkort een nieuwe batterij nodig.",
		sent_battery_low: "{name} heeft een nieuwe batterij nodig.",
		sent_unavailable: "{name} is onbereikbaar.",
		sent_unavailable_often: "{name} valt vaak weg.",
		sent_partner: "{name} is stil terwijl {partner} actief is.",
		sent_other: "{name}: {reason}",
		sent_more: "En nog {count}.",
		sent_all_good: "Alle apparaten melden zich zoals gewoonlijk.",
		sent_learning: "Pulse leert hoe vaak elk apparaat zich meldt.",
		span_minutes: "{n} minuten",
		span_hours: "{n} uur",
		span_hour: "1 uur",
		span_days: "{n} dagen",
		span_day: "1 dag",
		yesterday: "gisteren",
		flag_silent: "Al {span} stil",
		flag_gone: "Al {span} onbereikbaar",
		group_need: "Heeft je nodig",
		group_watch: "In de gaten",
		group_rhythm: "In ritme",
		group_learning: "Leert nog",
		monitor_head: "{count} apparaten · 7 dagen",
		monitor_head_one: "1 apparaat · 7 dagen",
		day_title: "Je dag met Pulse",
		day_to: "Aan {names}",
		day_nobody: "Nog geen ontvanger",
		status_battery: "Batterij {level}%",
		new_battery: "Nieuwe batterij",
		dh_silent: "Al {span} stil.",
		dh_unavailable: "Onbereikbaar.",
		dh_unavailable_for: "Al {span} onbereikbaar.",
		dh_unavailable_often: "Valt vaak weg.",
		dh_partner: "Stil, partner actief.",
		dh_battery: "Batterij op {level}%.",
		dh_learning: "Leert nog.",
		dh_ok: "In ritme.",
		dh_ignored: "Niet bewaakt.",
		dh_watch: "Ongewoon stil.",
		detail_every: "Meldt zich normaal {every}. Laatste melding {when}.",
		heartbeat_title: "Hartslag",
		heartbeat_days: "{days} dagen",
		heartbeat_range: "Periode",
		heartbeat_reach_legend: "Bleek = bereikbaar, geen melding",
		heartbeat_hatch_legend: "Gearceerd = geen gegevens",
		times_title: "Tijden van meldingen",
		times_day: "{day}, meldingen: {count}",
		times_none: "Geen meldingen op deze dag.",
		times_note: "Meldingen met minder dan {minutes} minuten ertussen tellen als één.",
		times_prev: "Vorige dag",
		times_next: "Volgende dag",
		heartbeat_legend: "Streepje = melding · hoger = meerdere",
		with_partner: "Met partnerapparaat",
		partner_quiet: "{partner} meldt zich nog – alleen {name} is stil.",
		partner_both: "Beide melden zich zoals gewoonlijk.",
		stat_changed: "Vervangen",
		welcome_head1: "Pulse",
		welcome_head2: "luistert.",
		welcome_lead: "Elk batterijapparaat heeft een ritme. Pulse kent het – en merkt het als het hapert.",
		ignored_count: "{count} niet bewaakt",
		show_list: "Lijst tonen",
		device_settings: "Instellingen",
		no_data_legend: "Geen gegevens – Pulse draaide niet",
		stat_rechargeable: "Oplaadbaar · globaal",
		set_head: "Pulse meldt zich om {time}.",
		set_quiet: "Rust {start}–{end}.",
		set_no_quiet: "Geen rusttijd.",
		set_failed: "uitgevallen apparaten",
		set_check: "‘Controleren’",
		set_battery: "batterijen",
		set_group: "{names} {level}",
		set_level_now: "meteen",
		set_level_daily: "in de samenvatting",
		set_level_off: "nooit",
		unit_volt: "{value} V",
		unit_millivolt: "{value} mV",
		unit_percent: "{value}%",
		battery_flag_low: "Zwak",
		battery_flag_ok: "OK",
		battery_count_type: "{count} × {type}",
		hour_label: "{h}:00",
		filter_empty: "Geen apparaat in dit filter.",
		heartbeat_aria: "{count} meldingen in {days} dagen",
		replaced_undo_failed: "Wissel kon niet ongedaan worden gemaakt",
		more_for: "Meer voor {name}",
		z2m_base: "Zigbee2MQTT-topic",
		z2m_base_hint: "MQTT-basistopic, standaard zigbee2mqtt. Alleen wijzigen als je Zigbee2MQTT een andere gebruikt.",
		z2m_base_invalid: "Ongeldige topic: niet leeg, geen # of +, geen schuine streep aan het begin of eind.",
		on: "Aan",
		advanced: "Basistopic",
		snooze_cancel: "Herinnering annuleren",
		snooze_cancelled: "Herinnering geannuleerd",
		read_only: "Alleen beheerders kunnen iets wijzigen.",
		levels_hint: "Uitgevallen: veel langer stil dan normaal of onbereikbaar. Controleren: opvallend stil of batterij onder 10%. ‘In de gaten’ blijft in het paneel.",
		recipients_hint: "Nieuwe telefoons komen er vanzelf bij tot je hier iets wijzigt. Andere diensten zoals Telegram, mail of groepen krijgen pas meldingen als je ze aanzet.",
		recovered_hint: "Ook herkende batterijwissels.",
		arrive_hint: "Meldingen wachten tot een van de gekozen personen thuis is. Geldt voor alle ontvangers.",
		persons_none: "Geen persoon gevonden in Home Assistant.",
		learning_hint: "Leert nog: heeft ongeveer 7 meldingen nodig om het ritme te kennen. Een apparaat dat alleen bij acties meldt, heeft meer tijd nodig.",
		learning_one: "Pulse leert 1 apparaat nog kennen.",
		learning_many: "Pulse leert {count} apparaten nog kennen.",
		pill_learning: "Leert nog",
		pill_waiting: "Wacht",
		status_waiting: "Wacht",
		dh_waiting: "Wacht op de eerste melding.",
		sent_waiting: "{name} wacht op de eerste melding na de batterijwissel.",
		day_line_summary: "Samenvatting {time}",
		day_line_quiet: "Rust van {start} tot {end}",
		day_line_no_quiet: "Geen rusttijd",
		hero_need1: "{count} apparaten",
		hero_need1_one: "Eén apparaat",
		hero_need: "hebben je nodig.",
		hero_need_one: "heeft je nodig.",
		hero_sub: "{ok} van {total} in ritme.",
		sent_strays_since: "{name} meldt zich sinds {day} nauwelijks nog, laatst {last}.",
		sent_strays_for: "{name} meldt zich al {span} nauwelijks nog, laatst {last}.",
		sent_startup: "{name} heeft zich sinds de herstart nog niet gemeld.",
		sent_pause: "{name} heeft zich sinds de pauze nog niet gemeld.",
		sent_radio_only: "{name} zendt, maar stuurt geen waarden.",
		sent_battery_missing: "{name} meldt zijn batterijniveau niet meer.",
		flag_strays: "Al {span} nauwelijks iets",
		status_cloud: "Cloud stil",
		dh_strays: "Al {span} nauwelijks iets.",
		dh_cloud: "Cloud reageert niet.",
		dh_startup: "Geen melding sinds de herstart.",
		dh_pause: "Nog geen melding sinds de pauze.",
		dh_radio_only: "Zendt zonder waarden.",
		dh_battery_missing: "Batterijniveau ontbreekt.",
		forecast_too_short: "Nog te kort bekeken voor een voorspelling",
		forecast_flat: "Percentage verandert nauwelijks – nog geen voorspelling",
		forecast_coarse: "Meldt alleen grove stappen – geen voorspelling",
		forecast_untrusted: "Percentage van een oplaadbare zegt te weinig – geen voorspelling",
		forecast_noisy: "Waarden schommelen te veel – geen voorspelling",
		forecast_days: "Nog maar een paar dagen",
		forecast_weeks: "Gaat nog ca. {lo}–{hi} weken mee",
		forecast_months: "Gaat nog ca. {lo}–{hi} maanden mee",
		forecast_years: "Gaat nog ca. {lo}–{hi} jaar mee",
		due_line: "Aan de beurt in de komende 8 weken: {items}",
		battery_due_many: "{count} binnenkort aan de beurt",
		battery_due_one: "1 binnenkort aan de beurt",
		cloud_outage_one: "{name}-cloud reageert niet – 1 apparaat getroffen",
		cloud_outage_many: "{name}-cloud reageert niet – {count} apparaten getroffen",
		cloud_device: "Cloudapparaat",
		important_badge: "Belangrijk",
		mark_important: "Als belangrijk markeren",
		unmark_important: "Niet meer belangrijk",
		important_devices: "Belangrijke apparaten",
		important_unreachable: "Belangrijk apparaat onbereikbaar",
		after_minutes: "na {n} min",
		often_calm: "Vaak onbereikbaar stopt",
		often_calm_after: "na {n} u stabiel",
		often_calm_week: "na 7 dagen",
		filter_important: "Belangrijk",
		filter_battery: "Batterij",
		ignore_action: "Niet meer bewaken",
		no_devices: "Nog geen batterijapparaten gevonden.",
		connection_lost: "Verbinding verbroken – Pulse toont de laatste stand en maakt opnieuw verbinding.",
		heartbeat_failed: "De hartslag kon niet worden geladen.",
		reload: "Opnieuw laden",
		search_label: "Apparaten doorzoeken",
		health_title: "Radioteller",
		health_hint: "Herkent apparaten die zenden, maar geen waarden meer sturen.",
		health_confirm_title: "Radioteller inschakelen?",
		health_confirm_text: "Pulse schakelt de health-controle in Zigbee2MQTT in. Zigbee2MQTT telt dan hoe vaak elk apparaat zendt – zo herkent Pulse apparaten die nog zenden, maar geen waarden meer sturen.",
		health_confirm_side: "Batterijapparaten sturen daardoor niets extra. Je kunt het altijd uitschakelen in de instellingen van Zigbee2MQTT.",
		partner_suggest: "Suggestie: {name}",
		partner_suggest_why: "vaak samen actief",
		partner_accept: "Gebruiken",
		partner_dismiss: "Negeren",
		new_forecast_title: "Batterijvoorspelling",
		new_forecast_text: "Elk apparaat toont ongeveer hoe lang de batterij nog meegaat. Het overzicht laat zien welke batterijen de komende weken aan de beurt zijn.",
		new_hero_title: "Problemen eerst",
		new_hero_text: "Heeft een apparaat je nodig, dan staat dat groot bovenaan. Belangrijke apparaten hebben een ster.",
		new_radio_title: "Zendt zonder waarden",
		new_radio_text: "Met de radioteller van Zigbee2MQTT merkt Pulse wanneer een apparaat nog zendt, maar niets meer meet.",
		new_cloud_title: "Rustig bij cloudstoringen",
		new_cloud_text: "Reageert een cloud niet meer, dan krijg je één samenvatting in plaats van veel meldingen. Ook stelt Pulse passende partnerapparaten voor.",
		new_calver_title: "Nieuwe versienummers",
		new_calver_text: "Vanaf nu lezen versies als jaar.maand.release: 26.10.4 is de vierde release in oktober 2026. De sprong vanaf 1.1.0 is bewust – updates worden zoals gewoonlijk gevonden.",
		due_untyped: "type onbekend: {names}",
		beta: "Bèta",
		mains_beta: "Apparaten op netstroom bewaken",
		mains_beta_hint: "Ook apparaten op het stroomnet: lampen, stekkers, rolluiken, thermostaten … uit elke integratie. Pulse meldt het als er een niet meer bereikbaar is of stil wordt terwijl hij zich normaal regelmatig meldt. Apparaten die vaak vanzelf weg zijn (stand-by, uitgeschakeld) leert Pulse kennen en blijft dan stil.",
		mains_devices: "Apparaten op netstroom",
		filter_mains: "Netstroom",
		mains_chip: "Netstroom",
		mains_note: "Werkt op netstroom, geen batterij. Pulse let op of het bereikbaar is en, als het zich regelmatig meldt, of het stil wordt.",
		texts: "Teksten",
		texts_hint: "Eigen titels en teksten voor meldingen over één apparaat. Samenvattingen blijven zoals ze zijn.",
		tpl_failed: "Uitgevallen",
		tpl_check: "Controleren",
		tpl_battery: "Batterij",
		tpl_recovered: "Weer terug",
		tpl_default: "Standaard",
		tpl_custom: "Eigen",
		tpl_title_field: "Titel",
		tpl_message_field: "Tekst",
		tpl_vars: "Variabelen",
		tpl_vars_hint: "Tik om in te voegen. {area} blijft leeg als de ruimte al in de naam staat; lege waarden verdwijnen met hun ‘ · ’.",
		tpl_preview: "Voorbeeld",
		tpl_reset: "Standaard gebruiken",
		tpl_save: "Opslaan",
		new_unreachable_title: "Belangrijke apparaten sneller",
		new_unreachable_text: "Hoe lang een belangrijk apparaat onbereikbaar mag zijn voordat Pulse „Controleren” meldt, kies je onder Instellingen › Bijzondere gevallen: 2, 5, 10 of 20 minuten.",
		new_often_title: "Wordt het erger? Pulse ziet het",
		new_often_text: "Valt een apparaat op het stroomnet ineens veel vaker weg dan de week ervoor, dan ziet Pulse dat niet meer als gewoonte: het toont „Valt vaak weg” en meldt een uitval weer na twee uur.",
		new_rename_title: "Hernoemen is geen teken van leven meer",
		new_rename_text: "Een apparaat hernoemen of naam, pictogram, ruimte, eenheid of ID van een entiteit wijzigen telt niet meer als melding. Een sensor die al dagen stil is, blijft stil na het hernoemen, ook na een herstart.",
		new_snooze_title: "Later herinneren",
		new_snooze_text: "„Later herinneren” biedt nu morgen, over een week of over een maand. Meldingen hebben ook „Over een week herinneren”.",
		new_local_title: "Meer apparaten vanzelf",
		new_local_text: "Spraakassistenten met ESPHome zoals de Home Assistant Voice PE en SMLIGHT-coördinatoren worden nu vanzelf bewaakt. Een coördinator op wifi telt niet meer als weg, alleen omdat zijn ethernet uit staat.",
		new_mains_title: "Apparaten op netstroom staan nu aan",
		new_mains_text: "Pulse let nu ook op lampen, stekkers en schakelaars op netstroom, uit elke integratie. Apparaten die vaak uit staan leert Pulse kennen. Uitzetten onder Instellingen.",
		new_layout_title: "Overzichtelijker",
		new_layout_text: "Ruimtes vallen op in de lijsten en Instellingen heeft een eigen tabblad: apparaten op netstroom en Zigbee2MQTT staan nu daar, Meldingen gaat alleen nog over meldingen.",
		new_texts_title: "Je eigen woorden",
		new_texts_text: "Pas de titel en tekst van elke melding aan, met placeholders en een voorbeeld.",
		new_labels_title: "Labels in plaats van klikken",
		new_labels_text: "Het HA-label pulse_important of pulse_ignore op een apparaat is genoeg. Meldingen noemen nu de ruimte.",
		new_languages_title: "Acht talen",
		new_languages_text: "Pulse spreekt nu ook Italiaans, Pools en Portugees, naast Engels, Duits, Frans, Spaans en Nederlands.",
		manual_title: "Met de hand toegevoegd",
		manual_add: "Apparaat toevoegen",
		manual_hint: "Camera’s, speakers, robotstofzuigers of elk ander apparaat dat Pulse niet vanzelf bewaakt. Pulse meldt wanneer er een niet meer bereikbaar is; of het speelt, wacht of uit staat telt niet. Werkt ook als het bewaken van apparaten op netstroom uit staat.",
		manual_remove: "{name} verwijderen",
		manual_added: "{name} wordt nu bewaakt.",
		manual_removed: "{name} wordt niet meer bewaakt.",
		manual_search: "Zoek naam, ruimte of integratie",
		manual_none: "Pulse bewaakt al elk apparaat dat het kan.",
		manual_no_match: "Geen apparaat gevonden.",
		manual_loading: "Apparaten laden …",
		manual_chip: "Met de hand toegevoegd",
		manual_note: "Met de hand toegevoegd. Pulse let erop of het bereikbaar is en, als het zich regelmatig meldt, of het stil wordt.",
		battery_entity: "Batterijsensor",
		battery_entity_none: "Geen",
		battery_entity_gone: "{name} (niet meer aanwezig)",
		battery_entity_hint: "Optioneel: een sensor van dit apparaat die de batterij meldt (spanning of procent). Die wordt alleen getoond en verandert niets: geen batterijstatus, geen herkenning van batterijwissels.",
		new_manual_title: "Elk apparaat toevoegen",
		new_manual_text: "Camera’s, Echo-speakers, robotstofzuigers of elk netwerkapparaat: voeg ze toe onder Instellingen, dan meldt Pulse wanneer er een niet meer bereikbaar is.",
		batch_title_replaced: "Batterijwissel noteren",
		batch_title_battery: "Batterij voor meerdere apparaten",
		batch_day: "Vervangen op",
		batch_day_hint: "Kies de dag waarop de batterijen echt zijn vervangen. Meldingen sindsdien tellen voor de nieuwe batterijen.",
		batch_keep: "Niet wijzigen",
		batch_settings_hint: "Alleen wat je hier wijzigt wordt overgenomen; de rest blijft per apparaat zoals het is.",
		batch_devices: "Apparaten · {count} gekozen",
		batch_search: "Zoek naam, model of ruimte",
		batch_all_model: "Alle {model} (+{count})",
		batch_none: "Nog geen batterijapparaten.",
		batch_next: "Verder ({count})",
		batch_back: "Terug",
		batch_confirm_today: "Nieuwe batterijen vandaag in:",
		batch_confirm_day: "Nieuwe batterijen op {day} in:",
		batch_go_replaced: "Noteren voor {count}",
		batch_go_battery: "Toepassen op {count}",
		batch_done_replaced: "Batterijwissel genoteerd voor {count} apparaten",
		batch_done_battery: "Batterij toegepast op {count} apparaten",
		batch_menu: "Meerdere",
		batch_menu_replaced: "Batterijronde noteren…",
		batch_menu_battery: "Batterij voor meerdere instellen…",
		replaced_earlier: "Op een eerdere dag vervangen…",
		group_snoozed: "Uitgesteld",
		group_off: "Bewust uit",
		status_powered_off: "Uitgeschakeld",
		status_season_off: "Seizoenspauze",
		season_off: "Seizoenspauze",
		season_off_hint: "Stil zolang het is opgeborgen. Pulse let weer op zodra het zich meldt.",
		season_off_done: "In seizoenspauze",
		season_on_done: "Wordt weer bewaakt",
		power_switch: "Stroom via",
		power_switch_hint: "Zolang deze schakelaar uit is, ontbreekt het apparaat niet",
		power_switch_none: "Geen",
		power_switch_intro: "De tussenstekker of wandschakelaar waaraan dit apparaat hangt. Zolang die uit is, verwacht Pulse niets van het apparaat en telt die tijd niet mee voor zijn ritme.",
		power_switch_remove: "Geen schakelaar",
		power_switch_done: "Schakelaar gekoppeld",
		power_switch_removed: "Schakelaar verwijderd",
		labels_title: "Labels",
		labels_hint: "Negeren: nooit bewaakt, zoals pulse_ignore. Seizoen: stil zolang opgeborgen; meldt het zich weer, dan bewaakt Pulse het, en verdwijnt het opnieuw, dan bevestig je ‘Seizoenspauze’.",
		labels_none: "Maak labels in Home Assistant (Instellingen, Ruimtes, labels en zones) en geef ze aan apparaten; kies dan hier wat ze voor Pulse betekenen.",
		label_normal: "Normaal",
		label_ignore: "Negeren",
		label_seasonal: "Seizoen",
		notes_import: "Aanvullen uit Battery Notes",
		notes_import_hint: "Type, aantal en laatste wissel voor {count} apparaten, alleen waar Pulse nog niets weet",
		notes_overwrite: "Alles uit Battery Notes overnemen",
		notes_overwrite_hint: "Vervangt ook types en aantallen die al in Pulse staan",
		notes_follow: "Batterijwissels volgen",
		notes_follow_hint: "Een wissel die in Battery Notes is genoteerd, komt ook in Pulse",
		notes_done: "Battery Notes: {types} types, {changes} wissels overgenomen",
		news_times_title: "De hartslag in detail",
		news_times_text: "Tik in de hartslagkalender van een apparaat op een dag om te zien wanneer het zich meldde, of kijk 14 in plaats van 7 dagen terug. Bleke streepjes tonen wanneer het bereikbaar was maar niets te melden had.",
		news_facets_title: "Batterijtype, model en fabrikant",
		news_facets_text: "Groepeer, sorteer en filter de apparatenlijst op batterijtype, model en meer, en combineer alles. Zoeken vindt ook batterijtypen.",
		news_rhythmbar_title: "De ritmebalk in het detail",
		news_rhythmbar_text: "Een apparaat toont nu de gekleurde balk uit de lijst boven de kalender van zeven dagen, in dezelfde kleuren.",
		news_batch_title: "Batterijen voor meerdere apparaten",
		news_batch_text: "Onder Apparaten, Batterijen: een hele batterijronde met de echte datum noteren, of type en aantal voor alle gelijke apparaten tegelijk instellen.",
		news_off_title: "Bewust uit",
		news_off_text: "Koppel de tussenstekker van een apparaat of geef het een seizoenslabel: zolang het uit is, blijft Pulse stil en telt die tijd niet mee voor zijn ritme.",
		news_later_title: "Uitgesteld blijft apart",
		news_later_text: "Een uitgesteld probleem telt niet meer als ‘heeft je nodig’. Het wacht in een eigen sectie tot de herinnering komt.",
		news_notes_title: "Werkt met Battery Notes",
		news_notes_text: "Neem types, aantallen en de laatste wissel over uit Battery Notes; daar genoteerde wissels komen ook in Pulse.",
		news_card_title: "Een kaart voor je dashboards",
		news_card_text: "Zet Pulse op elk dashboard: als tegel, als overzicht van de apparaten die je nodig hebben of als boodschappenlijst voor batterijen.",
		pause_1h: "1 uur pauzeren",
		pause_4h: "4 uur pauzeren",
		pause_open_menu: "Pauzeren tot ik hervat",
		pause_resume: "Pulse hervatten",
		pause_done: "Pulse is gepauzeerd",
		pause_resumed: "Pulse luistert weer",
		pause_until: "Gepauzeerd tot {when}",
		pause_open: "Gepauzeerd tot je hervat",
		pause_text: "Geen meldingen, ook geen kritieke, en deze tijd telt niet als stilte. Tegengehouden meldingen gaan daarna, tenzij het apparaat weer goed werkt.",
		news_pause_title: "Pauze voor onderhoud",
		news_pause_text: "Zigbee-netwerk opnieuw opbouwen of de router verhuizen? Pauzeer Pulse in het ⋮-menu of met pulse.pause: geen meldingen, en die tijd telt niet als stilte.",
		stock: "Batterijvoorraad",
		stock_intro: "Vul in hoeveel reservebatterijen je hebt. Pulse trekt ze bij elke batterijwissel af en laat weten wanneer je moet bijkopen. Oplaadbare batterijen tellen niet mee.",
		stock_none: "Niet geteld",
		stock_tap: "Tik om je voorraad in te vullen",
		stock_ok: "Voorraad volstaat",
		stock_buy: "Bijkopen",
		stock_spare: "{count} op voorraad",
		stock_count: "Tellen",
		stock_stop: "Niet meer tellen",
		stock_reserve: "Reserve",
		stock_reserve_hint: "Zoveel moeten er na de wissels van de komende 8 weken over zijn",
		stock_info: "{installed} in apparaten · {need} nodig in 8 weken",
		stock_devices: "Apparaten met {type} tonen",
		stock_batteries_one: "1 batterij",
		stock_batteries: "{count} batterijen",
		stock_to_buy: "{count} kopen",
		stock_other: "Ander type",
		stock_add: "Toevoegen",
		stock_fewer: "Minder",
		stock_more: "Meer",
		change_title: "Batterijwissel",
		change_delete: "Deze invoer verwijderen",
		change_delete_confirm: "De batterijwissel van {day} bij {name} verwijderen? Alle andere invoer blijft zoals die is.",
		change_delete_go: "Verwijderen",
		change_removed: "Invoer verwijderd",
		change_moved: "Datum gecorrigeerd",
		change_gone: "Deze invoer bestaat niet meer",
		changes_all: "Alle {count} tonen",
		changes_hint: "Tik op een invoer om de datum te corrigeren of hem te verwijderen.",
		news_builtin_title: "Levenstekens die er al zijn",
		news_builtin_text: "De instellingen tonen nu voor hoeveel apparaten ZHA en Matter zelf instaan. Zo zie je dat je daar niets hoeft in te schakelen.",
		news_batterylabel_title: "De batterij in de melding",
		news_batterylabel_text: "Batterijmeldingen noemen nu de batterij, bijvoorbeeld ‘Badkamer · 2× AAA · Batterij op 8 %’. {battery} werkt ook in je eigen teksten.",
		news_zhaevents_title: "Lekkagesensoren op ZHA blijven rustig",
		news_zhaevents_text: "Batterijapparaten op ZHA die alleen bij gebeurtenissen melden, staan niet meer als uitgevallen zolang ZHA ze nog hoort.",
		news_often_title: "Eén slechte nacht is niet voor altijd",
		news_often_text: "Een apparaat dat één nacht steeds wegviel, toonde een week lang \"Vaak onbereikbaar\". Nu stopt dat zodra het weer stabiel draait, standaard na 24 uur. In te stellen onder Meldingen, Bijzondere gevallen.",
		news_reachable_title: "Bereikbare apparaten lijken niet meer dood",
		news_reachable_text: "Een apparaat dat zelden iets meldt, zoals een Tado-kraan, leek dood op de apparatenpagina. De balk toont nu in lichtpaars wanneer het bereikbaar was. Hoge strepen zijn nog steeds alleen echte meldingen.",
		news_changes_title: "Batterijwissels corrigeren of verwijderen",
		news_changes_text: "Een wissel op de verkeerde dag of alleen als test genoteerd? Tik in het apparaatdetail onder Batterijwissels op een invoer om de datum te corrigeren of hem te verwijderen. Alle andere invoer blijft zoals die is.",
		news_nobattery_title: "Apparaten zonder batterij",
		news_nobattery_text: "Een sirene of sensor die op USB werkt in plaats van op batterijen: zet de soort batterij op „Geen batterij (USB of netstroom)”. Pulse blijft het apparaat bewaken en verwacht geen batterijniveau meer.",
		news_recharge_title: "Oplaadbare batterijen tellen niet mee",
		news_recharge_text: "Oplaadbare batterijen laad je op en koop je niet steeds opnieuw. Ze tellen niet meer mee in de batterijvoorraad en de boodschappenlijst. Gebruik je wegwerpbatterijen in IKEA PARASOLL, BADRING of VALLHORN, zet de soort dan op Alkaline. Nieuw: de soort \"Ingebouwde accu\", en een tik op het aantal toont in welke apparaten een type zit.",
		news_stock_title: "Batterijvoorraad",
		news_stock_text: "Vul je reservebatterijen in onder Overzicht > Batterijvoorraad. Pulse trekt bij elke wissel af, het boodschappenlijstje toont alleen wat ontbreekt, en je hoort het als een type bijna op is.",
		stock_add_type: "Type toevoegen",
		stock_pick: "Kiezen",
		stock_other_type: "Ander …",
		sort_by: "Sorteren: {what}",
		sort_name: "Naam",
		sort_status: "Status",
		sort_battery: "Batterijniveau",
		sort_last: "Laatste melding",
		filter_menu: "Filter",
		batch_menu_flags: "Meerdere markeren of negeren",
		batch_title_flags: "Meerdere apparaten",
		batch_important: "Belangrijk",
		batch_watch: "In de gaten",
		batch_flags_hint: "Apparaten met een Pulse-label in Home Assistant staan hier niet: voor hen beslist het label.",
		batch_go_flags: "{count} apparaten wijzigen",
		batch_done_flags: "{count} apparaten gewijzigd",
		mass_outage_title: "{count} apparaten van {integration} tegelijk stil",
		mass_outage_text: "Waarschijnlijk ligt het niet aan de apparaten, maar aan wat ze verbindt: een bridge, coördinator of hub. Controleer dat eerst.",
		why_title: "Waarom deze status?",
		why_listens: "Pulse luistert naar {count} waarden van dit apparaat. Elke echte melding telt als teken van leven.",
		why_listens_one: "Pulse luistert naar één waarde van dit apparaat. Elke echte melding telt als teken van leven.",
		why_exact: "Zigbee2MQTT zet een tijdstempel op elk bericht, dus ook meldingen zonder nieuwe waarde tellen.",
		why_via_yes: "{via} zegt of het bereikbaar is. Op dit moment wel.",
		why_via_no: "{via} zegt of het bereikbaar is. Op dit moment niet.",
		why_cloud: "Cloudapparaat: de cloud vraagt het op, dus alleen echte waardewijzigingen tellen, niet de opvragingen.",
		why_silence_reachable: "Stilte telt niet zolang het bereikbaar is: misschien heeft het gewoon niets te melden.",
		why_silence_mains: "Apparaat op netstroom: alleen ‘niet beschikbaar’ telt als weg, stilte niet.",
		why_silence_rhythm: "Het meldt zich meestal {every}. Stilte telt zodra die duidelijk langer duurt.",
		why_learning: "Pulse leert nog hoe vaak het zich meldt. Tot dan telt alleen lange stilte.",
		why_seasonal: "Seizoensapparaat: wordt het stil, dan vraagt Pulse of het in seizoenspauze is.",
		cloud_switch: "Cloudapparaat",
		cloud_switch_hint: "Alleen waardewijzigingen tellen als teken van leven, niet de opvragingen van de cloud. Bij bekende cloudintegraties stelt Pulse dit zelf in.",
		pause_date_menu: "Pauzeren tot een datum …",
		pause_date_title: "Pauzeren tot een datum",
		pause_date_label: "Weer opletten op",
		pause_date_hint: "Geen meldingen tot die dag begint, hooguit 30 dagen. Wat is tegengehouden komt dan. Na een pauze van een dag of langer krijg je een bericht dat Pulse weer oplet.",
		pause_date_go: "Pauzeren",
		seasonal_areas_title: "Seizoensruimtes",
		seasonal_areas_hint: "Elk apparaat in een seizoensruimte telt als seizoensapparaat, net als met een seizoenslabel: wordt het stil, dan vraagt Pulse of het in seizoenspauze is.",
		seasonal_areas_none: "Er zijn nog geen ruimtes in Home Assistant.",
		weekly_summary: "Weekoverzicht",
		weekly_summary_hint: "Eén keer per week op het tijdstip van de dagelijkse samenvatting: hoeveel apparaten in hun ritme zijn, welke je nodig hebben, batterijwissels en wat binnenkort aan de beurt is. Niet zolang Pulse gepauzeerd is.",
		weekly_day: "Dag",
		news_listtools_title: "Filteren, sorteren, meerdere wijzigen",
		news_listtools_text: "De apparatenlijst filtert op status, belang of batterij en sorteert op naam, status, batterijniveau of laatste melding. Markeer meerdere apparaten tegelijk als belangrijk of negeer ze.",
		news_holiday_title: "Vakantiehuis en winterpauze",
		news_holiday_text: "Pauzeren tot een datum, met een bericht als Pulse weer oplet en een wekelijkse herinnering bij een pauze zonder einde. Hele ruimtes kunnen seizoensruimtes zijn, en een weekoverzicht kan als melding komen.",
		news_why_title: "Waarom deze status?",
		news_why_text: "Het apparaatdetail legt uit waar Pulse naar luistert en wie voor het apparaat instaat. Cloudapparaten zijn met de hand in te stellen, accu’s van Ring en Eufy tellen als ingebouwd, en het overzicht wijst erop als veel apparaten van één bridge tegelijk stil worden.",
		group_type: "batterijtype",
		group_model: "apparaatmodel",
		sort_type: "Batterijtype",
		sort_model: "Apparaatmodel",
		sort_area: "Ruimte",
		facet_maker: "Fabrikant",
		facet_status: "Tonen",
		facet_any: "Alle",
		type_missing: "Batterijtype niet ingesteld",
		maker_missing: "Fabrikant onbekend",
		model_missing: "Model onbekend",
		filter_title: "Apparaten filteren",
		filter_hint: "De filters zijn te combineren. Elk filter biedt alleen aan wat de andere overlaten.",
		filter_reset: "Alle filters wissen",
		filter_reset_short: "Wissen",
		filter_show: "{count} apparaten tonen",
		filter_show_one: "1 apparaat tonen",
		filter_count: "{count} van {total} apparaten",
		collapse_all: "Alles inklappen",
		expand_all: "Alles uitklappen",
		picker_search: "Lijst doorzoeken",
		picker_none: "Niets komt overeen met ‘{query}’."
	},
	it: {
		title: "Pulse",
		subtitle: "Si accorge quando un sensore a batteria tace – si limita ad ascoltare e non consuma batteria.",
		tab_overview: "Panoramica",
		tab_devices: "Dispositivi",
		tab_notify: "Notifiche",
		tab_options: "Impostazioni",
		options_hl1: "{count} dispositivi",
		options_hl1_one: "Un dispositivo",
		options_hl2: "Pulse è in ascolto.",
		options_sub: "Scegli cosa sorveglia Pulse e cosa legge in più.",
		options_sub_mains: "Di cui {mains} alimentati da rete. Scegli cosa sorveglia Pulse e cosa legge in più.",
		options_watch: "Sorveglia",
		close: "Chiudi",
		more: "Altro",
		loading: "Caricamento di Pulse …",
		not_loaded: "Pulse non è ancora configurato. Aggiungi l’integrazione in Impostazioni → Dispositivi e servizi.",
		status_ok: "Regolare",
		status_learning: "In apprendimento",
		status_watch: "Da tenere d’occhio",
		status_check: "Da controllare",
		status_failed: "Guasto",
		ignored: "Non sorvegliato",
		batteries: "Batterie",
		nothing_due: "Niente da cambiare",
		last_change: "Ultimo cambio",
		zigbee: "Zigbee2MQTT",
		zigbee_hint: "Orario su ogni messaggio – nessun consumo extra di batteria.",
		zigbee_devices: "Dispositivi Zigbee",
		zigbee_sent: "Inviato a Zigbee2MQTT",
		recipients: "Destinatari",
		quiet: "Ore di quiete",
		off: "Disattivato",
		replaced: "Batteria sostituita",
		replaced_done: "Cambio registrato",
		later: "Ricorda più tardi",
		later_24: "Ricorda domani",
		later_168: "Ricorda tra una settimana",
		later_720: "Ricorda tra un mese",
		later_done_24: "Pulse te lo ricorderà domani",
		later_done_168: "Pulse te lo ricorderà tra una settimana",
		later_done_720: "Pulse te lo ricorderà tra un mese",
		snoozed_until: "Promemoria {when}",
		details: "Dettagli",
		ignore: "Non sorvegliato",
		label_set: "Impostato dall’etichetta di Home Assistant “{label}”.",
		ignore_hint: "Pulse lascia stare questo dispositivo.",
		ignored_done: "{name} non è più sorvegliato",
		resume: "Sorveglia di nuovo",
		undo: "Annulla",
		search: "Cerca tra {count} dispositivi",
		search_one: "Cerca tra 1 dispositivo",
		group_by: "Raggruppa per {what}",
		group_area: "area",
		group_status: "stato",
		group_none: "Nessun raggruppamento",
		col_last: "Ultimo segnale",
		no_area: "Nessuna area",
		no_results: "Nessun dispositivo corrisponde a “{query}”.",
		battery: "Batteria",
		voltage: "Tensione",
		battery_type: "Tipo",
		battery_count: "Quantità",
		chemistry: "Genere",
		chem_nimh: "Ricaricabile (NiMH)",
		chem_alkaline: "Alcalina",
		chem_lithium: "Litio",
		chem_builtin: "Batteria ricaricabile integrata",
		stat_builtin: "Integrata",
		chem_none: "Nessuna batteria (USB o rete)",
		no_battery_note: "Senza batteria: funziona tramite USB o alimentatore. Pulse continua a controllare che si faccia sentire e non si aspetta alcun livello della batteria.",
		chem_unknown: "Sconosciuto",
		type_unknown: "Non impostato",
		replaced_history: "Cambi batteria",
		never_replaced: "Nessun cambio registrato finora",
		monitoring: "Sorveglianza",
		important: "Dispositivo importante",
		important_hint: "Limiti più severi, “Da controllare” arriva subito, guasti come avvisi critici se vuoi.",
		partner: "Dispositivo partner",
		partner_hint: "Di solito si attivano insieme, ad es. serratura e contatto della porta. Se uno tace, Pulse se ne accorge prima.",
		partner_gone: "Dispositivo rimosso",
		partner_none: "Nessuno",
		open_device: "Apri la pagina del dispositivo",
		just_now: "proprio ora",
		minutes_ago: "{n} min fa",
		hours_ago: "{n} h fa",
		days_ago: "{n} giorni fa",
		day_ago: "ieri",
		every_minutes: "ogni {n} min",
		every_hours: "ogni {n} h",
		every_days: "ogni {n} giorni",
		unknown: "—",
		reachable: "Raggiungibile",
		today: "oggi",
		recipients_none: "Nessun telefono con l’app Home Assistant e nessun servizio notify trovato.",
		when: "Quando avvisare",
		level_failed: "Guasto",
		level_check: "Da controllare",
		level_battery: "Batteria in esaurimento",
		level_now: "Subito",
		level_daily: "Ogni giorno",
		level_off: "Disattivato",
		times: "Orari",
		summary_time: "Riepilogo giornaliero",
		quiet_from: "Dalle",
		quiet_to: "Alle",
		quiet_hint: "Le notifiche durante le ore di silenzio arrivano dopo. I guasti dei dispositivi importanti arrivano sempre, a meno che Pulse sia in pausa.",
		special: "Casi particolari",
		critical: "Avvisi critici",
		critical_hint: "Sensori di perdite, rilevatori di fumo, serrature – superano la modalità silenziosa e la concentrazione",
		arrive: "Solo quando c’è qualcuno a casa",
		recovered: "Quando un dispositivo torna",
		try_it: "Prova",
		test: "Invia notifica di prova",
		test_done: "Prova inviata a {count} telefono/i",
		test_none: "Nessun destinatario selezionato",
		summary_now: "Invia il riepilogo ora",
		summary_sent: "Riepilogo inviato",
		summary_empty: "Niente da riepilogare al momento",
		show_welcome: "Mostra benvenuto",
		open_integration: "Impostazioni dell’integrazione",
		news_sleepy_title: "I dispositivi dormienti non contano più come guasti",
		news_sleepy_text: "Alcune integrazioni segnano come non disponibile, tra un risveglio e l’altro, un sensore che si sveglia solo ogni qualche ora. Finché si fa sentire col suo ritmo, non è più un problema.",
		news_ends_title: "Avvisi batteria che spariscono da soli",
		news_ends_text: "“Livello batteria mancante” sparisce quando l’entità della batteria è disattivata. E dopo “Batteria sostituita” Pulse non aspetta più un segnale dai dispositivi che non hanno nulla da segnalare.",
		whats_new_title: "Novità di Pulse {version}",
		welcome_rhythm_title: "Conosce ogni ritmo",
		welcome_rhythm_text: "Pulse ha già imparato dagli ultimi 10 giorni quanto spesso si fa sentire ogni dispositivo.",
		welcome_listen_title: "Ascolta e basta",
		welcome_listen_text: "Non interroga mai un dispositivo. Questo non costa batteria né traffico radio.",
		welcome_notify_title: "Ti avvisa in tempo",
		welcome_notify_text: "Le cose importanti subito, tutto il resto una volta al giorno – con ore di quiete.",
		welcome_zigbee_title: "Segni di vita Zigbee",
		welcome_zigbee_text: "Fai aggiungere a Zigbee2MQTT un orario a ogni messaggio.",
		continue: "Continua",
		version: "Versione {version}",
		today_cap: "Oggi",
		yesterday_cap: "Ieri",
		builtin_title: "Segni di vita integrati",
		builtin_zha_hint: "ZHA segna un dispositivo a batteria come non disponibile 6 ore dopo l’ultimo messaggio. Fino ad allora conta come raggiungibile. Niente da attivare.",
		builtin_matter_hint: "Matter segnala da sé se un dispositivo è raggiungibile. Niente da attivare.",
		zigbee_active: "Attivo",
		zigbee_requested: "Richiesto",
		zigbee_confirm_title: "Attivare i segni di vita Zigbee?",
		zigbee_confirm_text: "Pulse attiva “last_seen” e “availability” in Zigbee2MQTT. Così Pulse nota anche i segnali senza un nuovo valore e scopre prima le interruzioni radio.",
		zigbee_confirm_side: "I dispositivi Zigbee che tacciono appaiono poi come non disponibili in Home Assistant. I dispositivi a batteria non inviano nulla in più. Puoi tornare indietro quando vuoi nelle impostazioni di Zigbee2MQTT.",
		zigbee_confirm_go: "Attiva",
		cancel: "Annulla",
		level_unreliable: "Ricaricabile – la percentuale dice poco, Pulse segue il ritmo",
		replaced_undone: "Cambio rimosso",
		filter_clear: "Rimuovi filtro",
		filter_label: "Solo: {what}",
		whats_new_all: "Tutte le novità",
		replaced_now: "Registra cambio batteria",
		battery_none_low: "Nessuna scarica",
		battery_low_one: "1 scarica",
		battery_low_many: "{count} scariche",
		hero_all: "Tutti i {count} dispositivi",
		hero_some: "{ok} dispositivi su {total}",
		hero_some_short: "{ok} su {total}",
		hero_beat: "vanno a ritmo.",
		hero_beat_short: "a ritmo.",
		hero_one: "Il tuo unico dispositivo",
		hero_beat_one: "va a ritmo.",
		hero_beat_off: "tace.",
		hero_learn1: "Pulse",
		hero_learn2: "sta imparando.",
		hero_none1: "Ancora nessun dispositivo",
		hero_none2: "a batteria.",
		sent_silent_for: "{name} tace da {span}.",
		sent_silent_since: "{name} tace da {day}.",
		sent_battery: "{name} avrà presto bisogno di una batteria nuova.",
		sent_battery_low: "{name} ha bisogno di una batteria nuova.",
		sent_unavailable: "{name} è irraggiungibile.",
		sent_unavailable_often: "{name} si disconnette spesso.",
		sent_partner: "{name} tace mentre {partner} è attivo.",
		sent_other: "{name}: {reason}",
		sent_more: "E altri {count}.",
		sent_all_good: "Tutti i dispositivi si fanno sentire come al solito.",
		sent_learning: "Pulse sta imparando quanto spesso si fa sentire ogni dispositivo.",
		span_minutes: "{n} minuti",
		span_hours: "{n} ore",
		span_hour: "1 ora",
		span_days: "{n} giorni",
		span_day: "1 giorno",
		yesterday: "ieri",
		flag_silent: "Tace da {span}",
		flag_gone: "Irraggiungibile da {span}",
		group_need: "Serve il tuo aiuto",
		group_watch: "Da tenere d’occhio",
		group_rhythm: "Regolari",
		group_learning: "In apprendimento",
		monitor_head: "{count} dispositivi · 7 giorni",
		monitor_head_one: "1 dispositivo · 7 giorni",
		day_title: "La tua giornata con Pulse",
		day_to: "A {names}",
		day_nobody: "Ancora nessun destinatario",
		status_battery: "Batteria {level}%",
		new_battery: "Batteria nuova",
		dh_silent: "Tace da {span}.",
		dh_unavailable: "Irraggiungibile.",
		dh_unavailable_for: "Irraggiungibile da {span}.",
		dh_unavailable_often: "Si disconnette spesso.",
		dh_partner: "Tace, partner attivo.",
		dh_battery: "Batteria al {level}%.",
		dh_learning: "Sta ancora imparando.",
		dh_ok: "Regolare.",
		dh_ignored: "Non sorvegliato.",
		dh_watch: "Insolitamente silenzioso.",
		detail_every: "Di solito si fa sentire {every}. Ultimo segnale {when}.",
		heartbeat_title: "Battito",
		heartbeat_days: "{days} giorni",
		heartbeat_range: "Periodo",
		heartbeat_reach_legend: "Chiaro = raggiungibile, nessun segnale",
		heartbeat_hatch_legend: "Tratteggiato = nessun dato",
		times_title: "Orari dei segnali",
		times_day: "{day}, segnali: {count}",
		times_none: "Nessun segnale in questo giorno.",
		times_note: "I segnali a meno di {minutes} minuti di distanza contano come uno.",
		times_prev: "Giorno precedente",
		times_next: "Giorno successivo",
		heartbeat_legend: "Tacca = segnale · più alta = diversi",
		with_partner: "Con dispositivo partner",
		partner_quiet: "{partner} continua a farsi sentire – solo {name} tace.",
		partner_both: "Entrambi si fanno sentire come al solito.",
		stat_changed: "Sostituita",
		welcome_head1: "Pulse",
		welcome_head2: "ascolta.",
		welcome_lead: "Ogni dispositivo a batteria ha un suo ritmo. Pulse lo conosce – e si accorge quando salta un battito.",
		ignored_count: "{count} non sorvegliati",
		show_list: "Mostra elenco",
		device_settings: "Impostazioni",
		no_data_legend: "Nessun dato – Pulse non era attivo",
		stat_rechargeable: "Ricaricabile · indicativo",
		set_head: "Pulse fa il punto alle {time}.",
		set_quiet: "Quiete {start}–{end}.",
		set_no_quiet: "Nessuna ora di quiete.",
		set_failed: "dispositivi guasti",
		set_check: "“Da controllare”",
		set_battery: "batterie",
		set_group: "{names} {level}",
		set_level_now: "subito",
		set_level_daily: "nel riepilogo",
		set_level_off: "mai",
		unit_volt: "{value} V",
		unit_millivolt: "{value} mV",
		unit_percent: "{value}%",
		battery_flag_low: "Scarica",
		battery_flag_ok: "OK",
		battery_count_type: "{count} × {type}",
		hour_label: "{h}:00",
		filter_empty: "Nessun dispositivo in questo filtro.",
		heartbeat_aria: "{count} segnali in {days} giorni",
		replaced_undo_failed: "Impossibile annullare il cambio",
		more_for: "Altro per {name}",
		z2m_base: "Topic Zigbee2MQTT",
		z2m_base_hint: "Topic base MQTT, predefinito zigbee2mqtt. Cambialo solo se il tuo Zigbee2MQTT ne usa un altro.",
		z2m_base_invalid: "Topic non valido: non vuoto, senza # o +, senza barra all’inizio o alla fine.",
		on: "Attivato",
		advanced: "Topic base",
		snooze_cancel: "Annulla promemoria",
		snooze_cancelled: "Promemoria annullato",
		read_only: "Solo gli amministratori possono fare modifiche.",
		levels_hint: "Guasto: tace molto più a lungo del solito o è irraggiungibile. Da controllare: insolitamente silenzioso o batteria sotto il 10%. “Da tenere d’occhio” resta nel pannello.",
		recipients_hint: "I nuovi telefoni vengono aggiunti da soli finché non cambi qualcosa qui. Altri servizi come Telegram, e-mail o gruppi ricevono notifiche solo quando li attivi.",
		recovered_hint: "Anche i cambi batteria rilevati.",
		arrive_hint: "Le notifiche aspettano finché una delle persone scelte è a casa. Vale per tutti i destinatari.",
		persons_none: "Nessuna persona trovata in Home Assistant.",
		learning_hint: "Sta ancora imparando: servono circa 7 segnali per conoscerne il ritmo. Un dispositivo che si fa sentire solo quando lo usi ci mette di più.",
		learning_one: "Pulse sta ancora conoscendo 1 dispositivo.",
		learning_many: "Pulse sta ancora conoscendo {count} dispositivi.",
		pill_learning: "In apprendimento",
		pill_waiting: "In attesa",
		status_waiting: "In attesa",
		dh_waiting: "In attesa del primo segnale.",
		sent_waiting: "{name} aspetta il primo segnale dopo il cambio batteria.",
		day_line_summary: "Riepilogo {time}",
		day_line_quiet: "Quiete dalle {start} alle {end}",
		day_line_no_quiet: "Nessuna ora di quiete",
		hero_need1: "{count} dispositivi",
		hero_need1_one: "Un dispositivo",
		hero_need: "hanno bisogno di te.",
		hero_need_one: "ha bisogno di te.",
		hero_sub: "{ok} su {total} a ritmo.",
		sent_strays_since: "{name} non si fa quasi più sentire da {day}, l’ultima volta {last}.",
		sent_strays_for: "{name} non si fa quasi più sentire da {span}, l’ultima volta {last}.",
		sent_startup: "{name} non si è fatto sentire dal riavvio.",
		sent_pause: "{name} non si è ancora fatto sentire dalla pausa.",
		sent_radio_only: "{name} trasmette ma non invia valori.",
		sent_battery_missing: "{name} non comunica più il livello della batteria.",
		flag_strays: "Quasi niente da {span}",
		status_cloud: "Cloud muto",
		dh_strays: "Quasi niente da {span}.",
		dh_cloud: "Il cloud non risponde.",
		dh_startup: "Nessun segnale dal riavvio.",
		dh_pause: "Nessun segnale dalla pausa.",
		dh_radio_only: "Trasmette, senza valori.",
		dh_battery_missing: "Livello batteria mancante.",
		forecast_too_short: "Non osservato abbastanza a lungo per una previsione",
		forecast_flat: "La percentuale cambia appena – ancora nessuna previsione",
		forecast_coarse: "Comunica solo valori approssimativi – nessuna previsione",
		forecast_untrusted: "La percentuale di una ricaricabile dice troppo poco – nessuna previsione",
		forecast_noisy: "I valori oscillano troppo – nessuna previsione",
		forecast_days: "Restano solo pochi giorni",
		forecast_weeks: "Dura ancora circa {lo}–{hi} settimane",
		forecast_months: "Dura ancora circa {lo}–{hi} mesi",
		forecast_years: "Dura ancora circa {lo}–{hi} anni",
		due_line: "Da cambiare nelle prossime 8 settimane: {items}",
		battery_due_many: "{count} da cambiare presto",
		battery_due_one: "1 da cambiare presto",
		cloud_outage_one: "Il cloud {name} non risponde – 1 dispositivo coinvolto",
		cloud_outage_many: "Il cloud {name} non risponde – {count} dispositivi coinvolti",
		cloud_device: "Dispositivo cloud",
		important_badge: "Importante",
		mark_important: "Segna come importante",
		unmark_important: "Non più importante",
		important_devices: "Dispositivi importanti",
		important_unreachable: "Dispositivo importante irraggiungibile",
		after_minutes: "dopo {n} min",
		often_calm: "Spesso irraggiungibile termina",
		often_calm_after: "dopo {n} h stabile",
		often_calm_week: "dopo 7 giorni",
		filter_important: "Importanti",
		filter_battery: "Batteria",
		ignore_action: "Smetti di sorvegliare",
		no_devices: "Ancora nessun dispositivo a batteria trovato.",
		connection_lost: "Connessione persa – Pulse mostra l’ultimo stato e si sta riconnettendo.",
		heartbeat_failed: "Impossibile caricare il battito.",
		reload: "Ricarica",
		search_label: "Cerca dispositivi",
		health_title: "Contatore radio",
		health_hint: "Individua i dispositivi che trasmettono ma non inviano più valori.",
		health_confirm_title: "Attivare il contatore radio?",
		health_confirm_text: "Pulse attiva il controllo di salute (health) in Zigbee2MQTT. Zigbee2MQTT conta poi quante volte trasmette ogni dispositivo – così Pulse può individuare i dispositivi che trasmettono ancora ma non inviano più valori.",
		health_confirm_side: "I dispositivi a batteria non inviano nulla in più. Puoi disattivarlo quando vuoi in Zigbee2MQTT, sotto Impostazioni.",
		partner_suggest: "Suggerimento: {name}",
		partner_suggest_why: "spesso attivi insieme",
		partner_accept: "Usa",
		partner_dismiss: "Ignora",
		new_forecast_title: "Previsione batterie",
		new_forecast_text: "Ogni dispositivo mostra all’incirca quanto durerà ancora la sua batteria. La panoramica elenca le batterie da cambiare nelle prossime settimane.",
		new_hero_title: "Prima i problemi",
		new_hero_text: "Quando un dispositivo ha bisogno di te, lo dice il titolo. I dispositivi importanti hanno una stella.",
		new_radio_title: "Trasmette, senza valori",
		new_radio_text: "Con il contatore radio di Zigbee2MQTT, Pulse si accorge quando un dispositivo trasmette ancora ma non misura più nulla.",
		new_cloud_title: "Calma durante i guasti del cloud",
		new_cloud_text: "Se un cloud smette di rispondere, ricevi un solo riepilogo invece di tanti avvisi. Pulse suggerisce anche dispositivi partner adatti.",
		new_calver_title: "Nuovi numeri di versione",
		new_calver_text: "D’ora in poi le versioni si leggono anno.mese.release: 26.10.4 è la quarta release di ottobre 2026. Il salto da 1.1.0 è voluto – gli aggiornamenti vengono trovati come sempre.",
		due_untyped: "tipo sconosciuto: {names}",
		beta: "Beta",
		mains_beta: "Sorveglia i dispositivi alimentati da rete",
		mains_beta_hint: "Anche i dispositivi collegati alla rete elettrica: lampade, prese, tapparelle, termostati … di qualsiasi integrazione. Pulse ti avvisa quando uno non è più raggiungibile o tace pur facendosi sentire di solito con regolarità. I dispositivi che spariscono spesso da soli (standby, spenti) vengono imparati e restano tranquilli.",
		mains_devices: "Dispositivi alimentati da rete",
		filter_mains: "Alimentati da rete",
		mains_chip: "Rete",
		mains_note: "Alimentato dalla rete elettrica, senza batteria. Pulse controlla se è raggiungibile e, se si fa sentire con regolarità, se tace.",
		texts: "Testi",
		texts_hint: "I tuoi titoli e testi per le notifiche su un singolo dispositivo. I riepiloghi restano come sono.",
		tpl_failed: "Guasto",
		tpl_check: "Da controllare",
		tpl_battery: "Batteria",
		tpl_recovered: "Di nuovo attivo",
		tpl_default: "Predefinito",
		tpl_custom: "Personalizzato",
		tpl_title_field: "Titolo",
		tpl_message_field: "Testo",
		tpl_vars: "Segnaposto",
		tpl_vars_hint: "Tocca per inserire. {area} resta vuoto se la stanza è già nel nome; i valori vuoti spariscono insieme al loro “ · ”.",
		tpl_preview: "Anteprima",
		tpl_reset: "Usa predefinito",
		tpl_save: "Salva",
		new_unreachable_title: "Dispositivi importanti prima",
		new_unreachable_text: "Quanto a lungo un dispositivo importante può restare irraggiungibile prima che Pulse dica “Da controllare” ora lo decidi tu, in Impostazioni › Casi particolari: 2, 5, 10 o 20 minuti.",
		new_often_title: "Peggiora? Pulse se ne accorge",
		new_often_text: "Se un dispositivo alimentato da rete si disconnette all’improvviso molto più spesso della settimana prima, Pulse non lo considera più un’abitudine: mostra “Si disconnette spesso” e segnala di nuovo un guasto dopo due ore.",
		new_rename_title: "Rinominare non è un segno di vita",
		new_rename_text: "Rinominare un dispositivo o cambiare nome, icona, area, unità o ID di un’entità non conta più come segnale. Un sensore muto da giorni resta muto dopo averlo rinominato, anche dopo un riavvio.",
		new_snooze_title: "Ricordamelo dopo",
		new_snooze_text: "“Ricorda più tardi” ora offre domani, tra una settimana o tra un mese. Anche le notifiche hanno “Ricorda tra una settimana”.",
		new_local_title: "Più dispositivi da soli",
		new_local_text: "Gli assistenti vocali ESPHome come Home Assistant Voice PE e i coordinatori SMLIGHT ora sono sorvegliati da soli. Un coordinatore in Wi-Fi non conta più come sparito solo perché la sua Ethernet è spenta.",
		new_mains_title: "I dispositivi alimentati da rete ora sono attivi",
		new_mains_text: "Pulse ora sorveglia anche lampade, prese e interruttori collegati alla rete, di qualsiasi integrazione. I dispositivi spesso spenti vengono imparati. Puoi disattivarlo in Impostazioni.",
		new_layout_title: "Più facile da leggere",
		new_layout_text: "Le stanze risaltano negli elenchi e Impostazioni ha una scheda tutta sua: lì ora ci sono i dispositivi alimentati da rete e Zigbee2MQTT, Notifiche riguarda solo le notifiche.",
		new_texts_title: "Con parole tue",
		new_texts_text: "Cambia titolo e testo di ogni notifica, con segnaposto e anteprima.",
		new_labels_title: "Etichette invece di clic",
		new_labels_text: "Basta l’etichetta HA pulse_important o pulse_ignore su un dispositivo. Le notifiche ora indicano la stanza.",
		new_languages_title: "Otto lingue",
		new_languages_text: "Pulse ora parla anche italiano, polacco e portoghese, oltre a inglese, tedesco, francese, spagnolo e olandese.",
		manual_title: "Aggiunti a mano",
		manual_add: "Aggiungi dispositivo",
		manual_hint: "Telecamere, altoparlanti, robot aspirapolvere o qualsiasi altro dispositivo che Pulse non sorveglia da solo. Pulse ti avvisa quando uno non è più raggiungibile; che stia suonando, sia inattivo o spento non conta. Funziona anche con la sorveglianza dei dispositivi alimentati da rete disattivata.",
		manual_remove: "Rimuovi {name}",
		manual_added: "{name} ora è sorvegliato.",
		manual_removed: "{name} non è più sorvegliato.",
		manual_search: "Cerca nome, stanza o integrazione",
		manual_none: "Pulse sorveglia già tutti i dispositivi possibili.",
		manual_no_match: "Nessun dispositivo corrisponde.",
		manual_loading: "Caricamento dei dispositivi …",
		manual_chip: "Aggiunto a mano",
		manual_note: "Aggiunto a mano. Pulse controlla se è raggiungibile e, se si fa sentire con regolarità, se tace.",
		battery_entity: "Sensore batteria",
		battery_entity_none: "Nessuno",
		battery_entity_gone: "{name} (non esiste più)",
		battery_entity_hint: "Facoltativo: un sensore di questo dispositivo che indica la sua batteria (tensione o percentuale). Viene solo mostrato e non cambia nulla: nessuno stato della batteria, nessun rilevamento del cambio batteria.",
		new_manual_title: "Aggiungi qualsiasi dispositivo",
		new_manual_text: "Telecamere, altoparlanti Echo, robot aspirapolvere o qualsiasi dispositivo di rete: aggiungili in Impostazioni, poi Pulse ti avvisa quando uno non è più raggiungibile.",
		batch_title_replaced: "Registra cambio batteria",
		batch_title_battery: "Impostazioni batteria per più dispositivi",
		batch_day: "Cambiate il",
		batch_day_hint: "Scegli il giorno in cui le batterie sono state davvero inserite. I segnali da quel giorno contano per le batterie nuove.",
		batch_keep: "Lascia com’è",
		batch_settings_hint: "Viene applicato solo ciò che cambi qui; tutto il resto rimane com’è su ogni dispositivo.",
		batch_devices: "Dispositivi · {count} scelti",
		batch_search: "Cerca nome, modello o stanza",
		batch_all_model: "Tutti i {model} (+{count})",
		batch_none: "Ancora nessun dispositivo a batteria.",
		batch_next: "Continua ({count})",
		batch_back: "Indietro",
		batch_confirm_today: "Batterie nuove oggi in:",
		batch_confirm_day: "Batterie nuove il {day} in:",
		batch_go_replaced: "Registra per {count}",
		batch_go_battery: "Applica a {count}",
		batch_done_replaced: "Cambio batteria registrato per {count} dispositivi",
		batch_done_battery: "Impostazioni batteria applicate a {count} dispositivi",
		batch_menu: "Più dispositivi",
		batch_menu_replaced: "Registra un giro di batterie…",
		batch_menu_battery: "Imposta la batteria per più…",
		replaced_earlier: "Cambiata in un giorno precedente…",
		group_snoozed: "Rimandati",
		group_off: "Spenti di proposito",
		status_powered_off: "Spento",
		status_season_off: "Pausa stagionale",
		season_off: "Pausa stagionale",
		season_off_hint: "Tranquillo finché è riposto. Pulse torna a sorvegliarlo appena si fa sentire.",
		season_off_done: "In pausa stagionale",
		season_on_done: "Di nuovo sorvegliato",
		power_switch: "Alimentato da",
		power_switch_hint: "Finché questo interruttore è spento, il dispositivo non manca",
		power_switch_none: "Nessuno",
		power_switch_intro: "La presa o l’interruttore a cui è collegato questo dispositivo. Finché è spento, Pulse non si aspetta nulla dal dispositivo e il tempo da spento resta fuori dal suo ritmo.",
		power_switch_remove: "Nessun interruttore",
		power_switch_done: "Interruttore collegato",
		power_switch_removed: "Interruttore rimosso",
		labels_title: "Etichette",
		labels_hint: "Ignora: mai sorvegliato, come pulse_ignore. Stagionale: tranquillo finché è riposto; appena si fa sentire di nuovo Pulse lo sorveglia, e quando sparisce di nuovo confermi tu “Pausa stagionale”.",
		labels_none: "Crea delle etichette in Home Assistant (Impostazioni, Aree, etichette e zone) e assegnale ai dispositivi; poi scegli qui cosa significano per Pulse.",
		label_normal: "Normale",
		label_ignore: "Ignora",
		label_seasonal: "Stagionale",
		notes_import: "Completa da Battery Notes",
		notes_import_hint: "Tipo, quantità e ultimo cambio per {count} dispositivi, solo dove Pulse non sa ancora nulla",
		notes_overwrite: "Prendi tutto da Battery Notes",
		notes_overwrite_hint: "Sostituisce anche tipi e quantità già impostati in Pulse",
		notes_follow: "Segui i cambi batteria",
		notes_follow_hint: "Un cambio registrato in Battery Notes viene registrato anche in Pulse",
		notes_done: "Battery Notes: {types} tipi, {changes} cambi importati",
		news_times_title: "Il battito nel dettaglio",
		news_times_text: "Tocca un giorno nel calendario del battito di un dispositivo per vedere quando ha inviato segnali, oppure guarda indietro di 14 giorni invece di 7. Le tacche chiare mostrano quando era raggiungibile ma non aveva nulla da segnalare.",
		news_facets_title: "Tipo di batteria, modello e produttore",
		news_facets_text: "Raggruppa, ordina e filtra l’elenco dei dispositivi per tipo di batteria, modello e altro, combinando tutto. Anche la ricerca trova i tipi di batteria.",
		news_rhythmbar_title: "La barra del ritmo nel dettaglio",
		news_rhythmbar_text: "Un dispositivo mostra ora la barra colorata dell’elenco sopra il calendario di sette giorni, con gli stessi colori.",
		news_batch_title: "Batterie per più dispositivi",
		news_batch_text: "In Dispositivi, Batterie: registra un intero giro di batterie con la sua data reale, oppure imposta tipo e quantità per tutti i dispositivi uguali in una volta.",
		news_off_title: "Spenti di proposito",
		news_off_text: "Collega la presa a cui è attaccato un dispositivo, o dagli un’etichetta stagionale: finché è spento, Pulse resta tranquillo e lascia quel tempo fuori dal suo ritmo.",
		news_later_title: "I rimandati restano da parte",
		news_later_text: "Un problema che hai rimandato non conta più come “ha bisogno di te”. Aspetta nella sua sezione finché non arriva il promemoria.",
		news_notes_title: "Funziona con Battery Notes",
		news_notes_text: "Importa tipi di batteria, quantità e ultimo cambio da Battery Notes, e i cambi registrati lì compaiono anche in Pulse.",
		news_card_title: "Una scheda per le tue dashboard",
		news_card_text: "Aggiungi Pulse a qualsiasi dashboard: come riquadro, come panoramica dei dispositivi da controllare o come lista della spesa delle batterie.",
		pause_1h: "Pausa di 1 ora",
		pause_4h: "Pausa di 4 ore",
		pause_open_menu: "Pausa finché non riprendo",
		pause_resume: "Riprendi Pulse",
		pause_done: "Pulse è in pausa",
		pause_resumed: "Pulse ascolta di nuovo",
		pause_until: "In pausa fino alle {when}",
		pause_open: "In pausa finché non riprendi",
		pause_text: "Nessuna notifica, nemmeno critica, e questo tempo non conta come silenzio. I messaggi trattenuti partono dopo, salvo che il dispositivo stia di nuovo bene.",
		news_pause_title: "Pausa per la manutenzione",
		news_pause_text: "Ricostruisci la rete Zigbee o sposti il router? Metti in pausa Pulse dal menu ⋮ o con pulse.pause: nessuna notifica, e il tempo non conta come silenzio.",
		stock: "Scorta di batterie",
		stock_intro: "Indica quante batterie di ricambio hai. Pulse le scala a ogni cambio batteria e ti avvisa quando conviene ricomprarle. Le ricaricabili non vengono contate.",
		stock_none: "Non conteggiato",
		stock_tap: "Tocca per inserire la scorta",
		stock_ok: "Scorta sufficiente",
		stock_buy: "Da ricomprare",
		stock_spare: "{count} di scorta",
		stock_count: "Conta",
		stock_stop: "Non contare più",
		stock_reserve: "Riserva",
		stock_reserve_hint: "Quante devono restare dopo i cambi delle prossime 8 settimane",
		stock_info: "{installed} nei dispositivi · {need} necessarie in 8 settimane",
		stock_devices: "Mostra i dispositivi con {type}",
		stock_batteries_one: "1 batteria",
		stock_batteries: "{count} batterie",
		stock_to_buy: "Comprane {count}",
		stock_other: "Altro tipo",
		stock_add: "Aggiungi",
		stock_fewer: "Meno",
		stock_more: "Più",
		change_title: "Cambio batteria",
		change_delete: "Elimina questa voce",
		change_delete_confirm: "Eliminare il cambio batteria del {day} di {name}? Tutte le altre voci restano come sono.",
		change_delete_go: "Elimina",
		change_removed: "Voce eliminata",
		change_moved: "Data corretta",
		change_gone: "Questa voce non esiste più",
		changes_all: "Mostra tutte e {count}",
		changes_hint: "Tocca una voce per correggerne la data o eliminarla.",
		news_builtin_title: "Segni di vita già presenti",
		news_builtin_text: "Le impostazioni mostrano ora per quanti dispositivi ZHA e Matter garantiscono da soli, così vedi che lì non c’è nulla da attivare.",
		news_batterylabel_title: "La batteria nella notifica",
		news_batterylabel_text: "Le notifiche della batteria indicano ora la batteria, per esempio «Bagno · 2× AAA · Batteria all’8 %». {battery} funziona anche nei tuoi testi.",
		news_zhaevents_title: "I sensori di perdite su ZHA restano tranquilli",
		news_zhaevents_text: "I dispositivi a batteria su ZHA che segnalano solo eventi non risultano più guasti finché ZHA li sente ancora.",
		news_often_title: "Una brutta notte non è per sempre",
		news_often_text: "Un dispositivo caduto più volte in una notte mostrava \"Spesso irraggiungibile\" per una settimana. Ora termina appena torna stabile, di default dopo 24 ore. Si imposta in Notifiche, Casi particolari.",
		news_reachable_title: "Raggiungibile non vuol dire muto",
		news_reachable_text: "Un dispositivo che comunica di rado, come una valvola Tado, sembrava morto nella pagina dei dispositivi. La barra ora mostra in viola chiaro quando era raggiungibile. Le barre alte restano solo le segnalazioni reali.",
		news_changes_title: "Correggere o eliminare i cambi batteria",
		news_changes_text: "Hai registrato un cambio nel giorno sbagliato o solo per prova? Nel dettaglio del dispositivo, sotto Cambi batteria, tocca una voce per correggerne la data o eliminarla. Tutte le altre voci restano come sono.",
		news_nobattery_title: "Dispositivi senza batteria",
		news_nobattery_text: "Una sirena o un sensore alimentato via USB invece che a batterie: imposta il tipo di batteria su «Nessuna batteria (USB o rete)». Pulse continua a sorvegliarlo e non si aspetta più un livello della batteria.",
		news_recharge_title: "Le ricaricabili restano fuori dalla scorta",
		news_recharge_text: "Le batterie ricaricabili si caricano, non si ricomprano: non contano più nella scorta e nella lista della spesa. Se usi batterie usa e getta in IKEA PARASOLL, BADRING o VALLHORN, imposta il genere su Alcalina. Novità: il genere \"Batteria ricaricabile integrata\", e toccando il numero di dispositivi vedi dove si usa un tipo.",
		news_stock_title: "Scorta di batterie",
		news_stock_text: "Inserisci le batterie di ricambio in Panoramica > Scorta di batterie. Pulse le scala a ogni cambio, la lista della spesa mostra solo ciò che manca, e vieni avvisato quando un tipo scarseggia.",
		stock_add_type: "Aggiungi un tipo",
		stock_pick: "Scegli",
		stock_other_type: "Altro …",
		sort_by: "Ordina: {what}",
		sort_name: "Nome",
		sort_status: "Stato",
		sort_battery: "Livello batteria",
		sort_last: "Ultimo segnale",
		filter_menu: "Filtra",
		batch_menu_flags: "Segna o ignora più dispositivi",
		batch_title_flags: "Più dispositivi",
		batch_important: "Importante",
		batch_watch: "Sotto controllo",
		batch_flags_hint: "I dispositivi con un’etichetta Pulse in Home Assistant non compaiono qui: per loro decide l’etichetta.",
		batch_go_flags: "Modifica {count} dispositivi",
		batch_done_flags: "{count} dispositivi modificati",
		mass_outage_title: "{count} dispositivi di {integration} silenziosi nello stesso momento",
		mass_outage_text: "Probabilmente non sono i dispositivi, ma ciò che li collega: bridge, coordinatore o hub. Controlla prima quello.",
		why_title: "Perché questo stato?",
		why_listens: "Pulse ascolta {count} valori di questo dispositivo. Ogni segnale reale conta come segno di vita.",
		why_listens_one: "Pulse ascolta un valore di questo dispositivo. Ogni segnale reale conta come segno di vita.",
		why_exact: "Zigbee2MQTT mette un orario su ogni messaggio, quindi contano anche i segnali senza un valore nuovo.",
		why_via_yes: "{via} indica se è raggiungibile. In questo momento lo è.",
		why_via_no: "{via} indica se è raggiungibile. In questo momento non lo è.",
		why_cloud: "Dispositivo cloud: il cloud lo interroga, quindi contano solo i veri cambi di valore, non le interrogazioni.",
		why_silence_reachable: "Il silenzio non conta finché è raggiungibile: forse non ha semplicemente nulla da segnalare.",
		why_silence_mains: "Dispositivo a rete elettrica: conta come assente solo «non disponibile», non il silenzio.",
		why_silence_rhythm: "Di solito si fa sentire {every}. Il silenzio conta appena dura chiaramente di più.",
		why_learning: "Pulse sta ancora imparando ogni quanto si fa sentire. Fino ad allora conta solo un lungo silenzio.",
		why_seasonal: "Stagionale: se diventa silenzioso, Pulse chiede se è in pausa stagionale.",
		cloud_switch: "Dispositivo cloud",
		cloud_switch_hint: "Contano come segni di vita solo i cambi di valore, non le interrogazioni del cloud. Per le integrazioni cloud note Pulse lo imposta da solo.",
		pause_date_menu: "Metti in pausa fino a una data …",
		pause_date_title: "Pausa fino a una data",
		pause_date_label: "Sorveglia di nuovo il",
		pause_date_hint: "Nessuna notifica finché non inizia quel giorno, al massimo 30 giorni. Allora arriva ciò che è stato trattenuto. Dopo una pausa di un giorno o più ricevi un avviso che Pulse sorveglia di nuovo.",
		pause_date_go: "Metti in pausa",
		seasonal_areas_title: "Aree stagionali",
		seasonal_areas_hint: "Ogni dispositivo in un’area stagionale è stagionale, come con un’etichetta stagionale: se diventa silenzioso, Pulse chiede se è in pausa stagionale.",
		seasonal_areas_none: "In Home Assistant non ci sono ancora aree.",
		weekly_summary: "Riepilogo settimanale",
		weekly_summary_hint: "Una volta a settimana all’ora del riepilogo giornaliero: quanti dispositivi sono nel loro ritmo, quali hanno bisogno di te, i cambi batteria e cosa scade presto. Non mentre Pulse è in pausa.",
		weekly_day: "Giorno",
		news_listtools_title: "Filtrare, ordinare, cambiarne tanti",
		news_listtools_text: "L’elenco dei dispositivi filtra per stato, importanza o batteria e ordina per nome, stato, livello batteria o ultimo segnale. Segna più dispositivi come importanti o ignorali in un colpo solo.",
		news_holiday_title: "Casa vacanze e pausa invernale",
		news_holiday_text: "Pausa fino a una data, con un avviso quando Pulse sorveglia di nuovo e un promemoria settimanale per una pausa senza fine. Intere aree possono essere stagionali, e un riepilogo settimanale può arrivare come notifica.",
		news_why_title: "Perché questo stato?",
		news_why_text: "Il dettaglio del dispositivo spiega cosa ascolta Pulse e chi garantisce per il dispositivo. I dispositivi cloud si impostano a mano, le batterie Ring ed Eufy contano come integrate e la panoramica segnala quando molti dispositivi dello stesso bridge diventano silenziosi insieme.",
		group_type: "tipo di batteria",
		group_model: "modello di dispositivo",
		sort_type: "Tipo di batteria",
		sort_model: "Modello di dispositivo",
		sort_area: "Area",
		facet_maker: "Produttore",
		facet_status: "Mostra",
		facet_any: "Tutti",
		type_missing: "Tipo di batteria non impostato",
		maker_missing: "Produttore sconosciuto",
		model_missing: "Modello sconosciuto",
		filter_title: "Filtra dispositivi",
		filter_hint: "I filtri si combinano. Ognuno propone solo ciò che gli altri lasciano.",
		filter_reset: "Rimuovi tutti i filtri",
		filter_reset_short: "Reimposta",
		filter_show: "Mostra {count} dispositivi",
		filter_show_one: "Mostra 1 dispositivo",
		filter_count: "{count} di {total} dispositivi",
		collapse_all: "Comprimi tutto",
		expand_all: "Espandi tutto",
		picker_search: "Cerca nell’elenco",
		picker_none: "Nulla corrisponde a “{query}”."
	},
	pl: {
		title: "Pulse",
		subtitle: "Zauważa, gdy czujnik na baterie cichnie – tylko słucha i nie zużywa baterii.",
		tab_overview: "Przegląd",
		tab_devices: "Urządzenia",
		tab_notify: "Powiadomienia",
		tab_options: "Ustawienia",
		options_hl1: "Urządzenia: {count}",
		options_hl1_one: "Jedno urządzenie",
		options_hl2: "Pulse słucha.",
		options_sub: "Wybierz, co Pulse obserwuje i co dodatkowo odczytuje.",
		options_sub_mains: "Na zasilaniu sieciowym: {mains}. Wybierz, co Pulse obserwuje i co dodatkowo odczytuje.",
		options_watch: "Obserwuj",
		close: "Zamknij",
		more: "Więcej",
		loading: "Ładowanie Pulse …",
		not_loaded: "Pulse nie jest jeszcze skonfigurowany. Dodaj integrację w Ustawienia → Urządzenia oraz usługi.",
		status_ok: "W rytmie",
		status_learning: "Uczy się",
		status_watch: "Pod obserwacją",
		status_check: "Sprawdź",
		status_failed: "Awaria",
		ignored: "Niemonitorowane",
		batteries: "Baterie",
		nothing_due: "Nic do wymiany",
		last_change: "Ostatnia wymiana",
		zigbee: "Zigbee2MQTT",
		zigbee_hint: "Znacznik czasu przy każdej wiadomości – bez dodatkowego zużycia baterii.",
		zigbee_devices: "Urządzenia Zigbee",
		zigbee_sent: "Wysłano do Zigbee2MQTT",
		recipients: "Odbiorcy",
		quiet: "Godziny ciszy",
		off: "Wył.",
		replaced: "Bateria wymieniona",
		replaced_done: "Wymiana zapisana",
		later: "Przypomnij później",
		later_24: "Przypomnij jutro",
		later_168: "Przypomnij za tydzień",
		later_720: "Przypomnij za miesiąc",
		later_done_24: "Pulse przypomni ci jutro",
		later_done_168: "Pulse przypomni ci za tydzień",
		later_done_720: "Pulse przypomni ci za miesiąc",
		snoozed_until: "Przypomni: {when}",
		details: "Szczegóły",
		ignore: "Niemonitorowane",
		label_set: "Ustawione przez etykietę Home Assistant „{label}”.",
		ignore_hint: "Pulse zostawia to urządzenie w spokoju.",
		ignored_done: "Pulse już nie monitoruje: {name}",
		resume: "Monitoruj ponownie",
		undo: "Cofnij",
		search: "Szukaj wśród {count} urządzeń",
		search_one: "Szukaj w 1 urządzeniu",
		group_by: "Grupuj wg: {what}",
		group_area: "obszar",
		group_status: "status",
		group_none: "Bez grupowania",
		col_last: "Ostatnie zgłoszenie",
		no_area: "Bez obszaru",
		no_results: "Żadne urządzenie nie pasuje do „{query}”.",
		battery: "Bateria",
		voltage: "Napięcie",
		battery_type: "Typ",
		battery_count: "Liczba",
		chemistry: "Rodzaj",
		chem_nimh: "Akumulator (NiMH)",
		chem_alkaline: "Alkaliczna",
		chem_lithium: "Litowa",
		chem_builtin: "Wbudowany akumulator",
		stat_builtin: "Wbudowany",
		chem_none: "Bez baterii (USB lub zasilacz)",
		no_battery_note: "Bez baterii: zasilane przez USB lub zasilacz. Pulse nadal sprawdza, czy się zgłasza, i nie oczekuje poziomu baterii.",
		chem_unknown: "Nieznany",
		type_unknown: "Nie ustawiono",
		replaced_history: "Wymiany baterii",
		never_replaced: "Brak zapisanych wymian",
		monitoring: "Monitorowanie",
		important: "Ważne urządzenie",
		important_hint: "Ostrzejsze limity, „Sprawdź” przychodzi od razu, a awarie, jeśli chcesz, jako alerty krytyczne.",
		partner: "Urządzenie partnerskie",
		partner_hint: "Zwykle działają razem, np. zamek i czujnik drzwi. Gdy jedno ucichnie, Pulse zauważy to szybciej.",
		partner_gone: "Urządzenie usunięte",
		partner_none: "Brak",
		open_device: "Otwórz stronę urządzenia",
		just_now: "przed chwilą",
		minutes_ago: "{n} min temu",
		hours_ago: "{n} godz. temu",
		days_ago: "{n} dni temu",
		day_ago: "wczoraj",
		every_minutes: "co {n} min",
		every_hours: "co {n} godz.",
		every_days: "co {n} dni",
		unknown: "—",
		reachable: "Osiągalne",
		today: "dziś",
		recipients_none: "Nie znaleziono telefonu z aplikacją Home Assistant ani usługi notify.",
		when: "Kiedy powiadamiać",
		level_failed: "Awaria",
		level_check: "Sprawdź",
		level_battery: "Słaba bateria",
		level_now: "Od razu",
		level_daily: "Codziennie",
		level_off: "Wył.",
		times: "Godziny",
		summary_time: "Codzienne podsumowanie",
		quiet_from: "Od",
		quiet_to: "Do",
		quiet_hint: "Powiadomienia z godzin ciszy przyjdą później. Awarie ważnych urządzeń docierają zawsze, chyba że Pulse jest wstrzymany.",
		special: "Przypadki szczególne",
		critical: "Alerty krytyczne",
		critical_hint: "Czujniki zalania, czujki dymu, zamki – przebijają się przez tryb cichy i skupienie",
		arrive: "Tylko gdy ktoś jest w domu",
		recovered: "Gdy urządzenie wróci",
		try_it: "Wypróbuj",
		test: "Wyślij powiadomienie testowe",
		test_done: "Test wysłany, telefony: {count}",
		test_none: "Nie wybrano odbiorcy",
		summary_now: "Wyślij podsumowanie teraz",
		summary_sent: "Podsumowanie wysłane",
		summary_empty: "Na razie nie ma czego podsumować",
		show_welcome: "Pokaż powitanie",
		open_integration: "Ustawienia integracji",
		news_sleepy_title: "Uśpione urządzenia nie liczą się już jako awaria",
		news_sleepy_text: "Niektóre integracje pokazują czujnik, który budzi się tylko co kilka godzin, w międzyczasie jako niedostępny. Dopóki zgłasza się w swoim rytmie, nie jest to już problem.",
		news_ends_title: "Komunikaty o baterii, które znikają same",
		news_ends_text: "„Brak poziomu baterii” znika, gdy encja baterii zostanie wyłączona. A po „Bateria wymieniona” Pulse nie czeka już na zgłoszenie od urządzeń, które nie mają nic do zgłoszenia.",
		whats_new_title: "Nowości w Pulse {version}",
		welcome_rhythm_title: "Zna każdy rytm",
		welcome_rhythm_text: "Pulse już nauczył się z ostatnich 10 dni, jak często zgłasza się każde urządzenie.",
		welcome_listen_title: "Tylko słucha",
		welcome_listen_text: "Nigdy nie odpytuje urządzeń. Nie kosztuje to baterii ani ruchu radiowego.",
		welcome_notify_title: "Mówi ci w porę",
		welcome_notify_text: "Ważne sprawy od razu, wszystko inne raz dziennie – z godzinami ciszy.",
		welcome_zigbee_title: "Oznaki życia z Zigbee",
		welcome_zigbee_text: "Pozwól Zigbee2MQTT dodawać znacznik czasu do każdej wiadomości.",
		continue: "Dalej",
		version: "Wersja {version}",
		today_cap: "Dziś",
		yesterday_cap: "Wczoraj",
		builtin_title: "Wbudowane oznaki życia",
		builtin_zha_hint: "ZHA oznacza urządzenie na baterie jako niedostępne 6 godz. po jego ostatniej wiadomości. Do tego czasu liczy się jako osiągalne. Nic do włączania.",
		builtin_matter_hint: "Matter sam zgłasza, czy urządzenie jest osiągalne. Nic do włączania.",
		zigbee_active: "Aktywne",
		zigbee_requested: "Zlecone",
		zigbee_confirm_title: "Włączyć oznaki życia z Zigbee?",
		zigbee_confirm_text: "Pulse włączy „last_seen” i „availability” w Zigbee2MQTT. Dzięki temu Pulse zauważy też zgłoszenia bez nowej wartości i szybciej wykryje zaniki łączności radiowej.",
		zigbee_confirm_side: "Urządzenia Zigbee, które ucichły, będą wtedy widoczne w Home Assistant jako niedostępne. Urządzenia na baterie nie wysyłają nic dodatkowego. Możesz to w każdej chwili cofnąć w ustawieniach Zigbee2MQTT.",
		zigbee_confirm_go: "Włącz",
		cancel: "Anuluj",
		level_unreliable: "Akumulator – procenty niewiele mówią, Pulse patrzy na rytm",
		replaced_undone: "Wymiana usunięta",
		filter_clear: "Usuń filtr",
		filter_label: "Tylko: {what}",
		whats_new_all: "Wszystkie zmiany",
		replaced_now: "Zapisz wymianę baterii",
		battery_none_low: "Żadna nie jest słaba",
		battery_low_one: "1 słaba",
		battery_low_many: "Słabe: {count}",
		hero_all: "Wszystkie urządzenia ({count})",
		hero_some: "{ok} z {total} urządzeń",
		hero_some_short: "{ok} z {total}",
		hero_beat: "w rytmie.",
		hero_beat_short: "w rytmie.",
		hero_one: "Twoje jedyne urządzenie",
		hero_beat_one: "jest w rytmie.",
		hero_beat_off: "milczy.",
		hero_learn1: "Pulse",
		hero_learn2: "się uczy.",
		hero_none1: "Jeszcze brak",
		hero_none2: "urządzeń na baterie.",
		sent_silent_for: "{name} milczy od {span}.",
		sent_silent_since: "{name} milczy, ostatnie zgłoszenie: {day}.",
		sent_battery: "{name} wkrótce potrzebuje nowej baterii.",
		sent_battery_low: "{name} potrzebuje nowej baterii.",
		sent_unavailable: "{name}: brak połączenia.",
		sent_unavailable_often: "{name} często traci połączenie.",
		sent_partner: "{name} milczy, choć {partner} działa.",
		sent_other: "{name}: {reason}",
		sent_more: "I jeszcze {count}.",
		sent_all_good: "Każde urządzenie zgłasza się jak zwykle.",
		sent_learning: "Pulse uczy się, jak często zgłasza się każde urządzenie.",
		span_minutes: "{n} min",
		span_hours: "{n} godzin",
		span_hour: "godziny",
		span_days: "{n} dni",
		span_day: "doby",
		yesterday: "wczoraj",
		flag_silent: "Cisza od {span}",
		flag_gone: "Nieosiągalne od {span}",
		group_need: "Wymaga uwagi",
		group_watch: "Pod obserwacją",
		group_rhythm: "W rytmie",
		group_learning: "Uczy się",
		monitor_head: "Urządzenia: {count} · 7 dni",
		monitor_head_one: "1 urządzenie · 7 dni",
		day_title: "Twój dzień z Pulse",
		day_to: "Do: {names}",
		day_nobody: "Jeszcze brak odbiorcy",
		status_battery: "Bateria {level}%",
		new_battery: "Nowa bateria",
		dh_silent: "Cisza od {span}.",
		dh_unavailable: "Nieosiągalne.",
		dh_unavailable_for: "Nieosiągalne od {span}.",
		dh_unavailable_often: "Często traci połączenie.",
		dh_partner: "Cisza, partner aktywny.",
		dh_battery: "Bateria: {level}%.",
		dh_learning: "Wciąż się uczy.",
		dh_ok: "W rytmie.",
		dh_ignored: "Niemonitorowane.",
		dh_watch: "Niezwykle cicho.",
		detail_every: "Zwykle zgłasza się {every}. Ostatnie zgłoszenie: {when}.",
		heartbeat_title: "Bicie serca",
		heartbeat_days: "{days} dni",
		heartbeat_range: "Okres",
		heartbeat_reach_legend: "Blade = osiągalne, brak zgłoszeń",
		heartbeat_hatch_legend: "Zakreskowane = brak danych",
		times_title: "Godziny zgłoszeń",
		times_day: "{day}, zgłoszenia: {count}",
		times_none: "Brak zgłoszeń w tym dniu.",
		times_note: "Zgłoszenia w odstępie krótszym niż {minutes} min liczą się jako jedno.",
		times_prev: "Poprzedni dzień",
		times_next: "Następny dzień",
		heartbeat_legend: "Kreska = zgłoszenie · wyższa = kilka",
		with_partner: "Z urządzeniem partnerskim",
		partner_quiet: "{partner} wciąż się zgłasza – tylko {name} milczy.",
		partner_both: "Oba zgłaszają się jak zwykle.",
		stat_changed: "Wymieniono",
		welcome_head1: "Pulse",
		welcome_head2: "słucha.",
		welcome_lead: "Każde urządzenie na baterie ma swój rytm. Pulse go zna – i zauważa, gdy coś się w nim zgubi.",
		ignored_count: "Niemonitorowane: {count}",
		show_list: "Pokaż listę",
		device_settings: "Ustawienia",
		no_data_legend: "Brak danych – Pulse nie działał",
		stat_rechargeable: "Akumulator · orientacyjnie",
		set_head: "Pulse odzywa się o {time}.",
		set_quiet: "Cisza {start}–{end}.",
		set_no_quiet: "Bez godzin ciszy.",
		set_failed: "awarie",
		set_check: "„Sprawdź”",
		set_battery: "baterie",
		set_group: "{names} {level}",
		set_level_now: "od razu",
		set_level_daily: "w podsumowaniu",
		set_level_off: "nigdy",
		unit_volt: "{value} V",
		unit_millivolt: "{value} mV",
		unit_percent: "{value}%",
		battery_flag_low: "Słaba",
		battery_flag_ok: "OK",
		battery_count_type: "{count} × {type}",
		hour_label: "{h}:00",
		filter_empty: "Brak urządzeń w tym filtrze.",
		heartbeat_aria: "Zgłoszenia: {count} w ciągu {days} dni",
		replaced_undo_failed: "Nie udało się cofnąć wymiany",
		more_for: "Więcej: {name}",
		z2m_base: "Temat Zigbee2MQTT",
		z2m_base_hint: "Bazowy temat MQTT, domyślnie zigbee2mqtt. Zmień go tylko, jeśli twój Zigbee2MQTT używa innego.",
		z2m_base_invalid: "Nieprawidłowy temat: nie może być pusty, bez # i +, bez ukośnika na początku ani na końcu.",
		on: "Wł.",
		advanced: "Temat bazowy",
		snooze_cancel: "Anuluj przypomnienie",
		snooze_cancelled: "Przypomnienie anulowane",
		read_only: "Tylko administratorzy mogą wprowadzać zmiany.",
		levels_hint: "Awaria: cisza znacznie dłuższa niż zwykle albo brak połączenia. Sprawdź: niezwykle cicho albo bateria poniżej 10%. „Pod obserwacją” zostaje w panelu.",
		recipients_hint: "Nowe telefony dochodzą automatycznie, dopóki niczego tu nie zmienisz. Inne usługi, jak Telegram, e-mail czy grupy, dostają powiadomienia dopiero po włączeniu.",
		recovered_hint: "Także wykryte wymiany baterii.",
		arrive_hint: "Powiadomienia czekają, aż któraś z wybranych osób będzie w domu. Dotyczy wszystkich odbiorców.",
		persons_none: "Nie znaleziono żadnej osoby w Home Assistant.",
		learning_hint: "Wciąż się uczy: potrzebuje około 7 zgłoszeń, by poznać rytm. Urządzenie, które zgłasza się tylko przy użyciu, potrzebuje więcej czasu.",
		learning_one: "Pulse wciąż poznaje 1 urządzenie.",
		learning_many: "Pulse wciąż poznaje urządzenia: {count}.",
		pill_learning: "Uczy się",
		pill_waiting: "Czeka",
		status_waiting: "Czeka",
		dh_waiting: "Czeka na pierwsze zgłoszenie.",
		sent_waiting: "{name} czeka na pierwsze zgłoszenie po wymianie baterii.",
		day_line_summary: "Podsumowanie {time}",
		day_line_quiet: "Cisza od {start} do {end}",
		day_line_no_quiet: "Bez godzin ciszy",
		hero_need1: "Urządzenia: {count}",
		hero_need1_one: "Jedno urządzenie",
		hero_need: "czekają na ciebie.",
		hero_need_one: "czeka na ciebie.",
		hero_sub: "{ok} z {total} w rytmie.",
		sent_strays_since: "{name} prawie się nie zgłasza (początek: {day}), ostatnio {last}.",
		sent_strays_for: "{name} prawie się nie zgłasza od {span}, ostatnio {last}.",
		sent_startup: "{name}: brak zgłoszenia od restartu.",
		sent_pause: "{name} nie odezwał się od wstrzymania.",
		sent_radio_only: "{name} nadaje, ale nie wysyła wartości.",
		sent_battery_missing: "{name} nie podaje już poziomu baterii.",
		flag_strays: "Prawie cisza od {span}",
		status_cloud: "Chmura milczy",
		dh_strays: "Prawie cisza od {span}.",
		dh_cloud: "Chmura nie odpowiada.",
		dh_startup: "Brak zgłoszenia od restartu.",
		dh_pause: "Brak zgłoszenia od wstrzymania.",
		dh_radio_only: "Nadaje, ale bez wartości.",
		dh_battery_missing: "Brak poziomu baterii.",
		forecast_too_short: "Za krótka obserwacja na prognozę",
		forecast_flat: "Procenty prawie się nie zmieniają – na razie bez prognozy",
		forecast_coarse: "Zgłasza tylko duże skoki – bez prognozy",
		forecast_untrusted: "Procenty akumulatora mówią za mało – bez prognozy",
		forecast_noisy: "Wartości za bardzo się wahają – bez prognozy",
		forecast_days: "Zostało tylko kilka dni",
		forecast_weeks: "Wystarczy jeszcze na ok. {lo}–{hi} tyg.",
		forecast_months: "Wystarczy jeszcze na ok. {lo}–{hi} mies.",
		forecast_years: "Wystarczy jeszcze na ok. {lo}–{hi} lat",
		due_line: "Do wymiany w ciągu 8 tygodni: {items}",
		battery_due_many: "Wkrótce do wymiany: {count}",
		battery_due_one: "1 wkrótce do wymiany",
		cloud_outage_one: "Chmura {name} nie odpowiada – dotyczy 1 urządzenia",
		cloud_outage_many: "Chmura {name} nie odpowiada – dotyczy urządzeń: {count}",
		cloud_device: "Urządzenie w chmurze",
		important_badge: "Ważne",
		mark_important: "Oznacz jako ważne",
		unmark_important: "Usuń oznaczenie „ważne”",
		important_devices: "Ważne urządzenia",
		important_unreachable: "Ważne urządzenie nieosiągalne",
		after_minutes: "po {n} min",
		often_calm: "Koniec „Często traci połączenie”",
		often_calm_after: "po {n} h stabilnie",
		often_calm_week: "po 7 dniach",
		filter_important: "Ważne",
		filter_battery: "Bateria",
		ignore_action: "Przestań monitorować",
		no_devices: "Nie znaleziono jeszcze urządzeń na baterie.",
		connection_lost: "Utracono połączenie – Pulse pokazuje ostatni stan i łączy się ponownie.",
		heartbeat_failed: "Nie udało się wczytać bicia serca.",
		reload: "Wczytaj ponownie",
		search_label: "Szukaj urządzeń",
		health_title: "Licznik radiowy",
		health_hint: "Wykrywa urządzenia, które nadają, ale nie wysyłają już wartości.",
		health_confirm_title: "Włączyć licznik radiowy?",
		health_confirm_text: "Pulse włączy kontrolę stanu (health check) w Zigbee2MQTT. Zigbee2MQTT liczy wtedy, jak często każde urządzenie nadaje – dzięki temu Pulse wykryje urządzenia, które wciąż nadają, ale nie wysyłają już wartości.",
		health_confirm_side: "Urządzenia na baterie nie wysyłają nic dodatkowego. Możesz to w każdej chwili wyłączyć w Zigbee2MQTT w Ustawieniach.",
		partner_suggest: "Propozycja: {name}",
		partner_suggest_why: "często aktywne razem",
		partner_accept: "Użyj",
		partner_dismiss: "Odrzuć",
		new_forecast_title: "Prognoza baterii",
		new_forecast_text: "Każde urządzenie pokazuje w przybliżeniu, na jak długo wystarczy jego bateria. Przegląd pokazuje, które baterie trzeba będzie wymienić w najbliższych tygodniach.",
		new_hero_title: "Najpierw problemy",
		new_hero_text: "Gdy urządzenie cię potrzebuje, mówi to nagłówek. Ważne urządzenia mają gwiazdkę.",
		new_radio_title: "Nadaje, ale bez wartości",
		new_radio_text: "Dzięki licznikowi radiowemu Zigbee2MQTT Pulse zauważa, gdy urządzenie wciąż nadaje, ale niczego już nie mierzy.",
		new_cloud_title: "Spokój przy awariach chmury",
		new_cloud_text: "Gdy chmura przestaje odpowiadać, dostajesz jedno podsumowanie zamiast wielu alertów. Pulse proponuje też pasujące urządzenia partnerskie.",
		new_calver_title: "Nowe numery wersji",
		new_calver_text: "Od teraz wersje mają postać rok.miesiąc.wydanie: 26.10.4 to czwarte wydanie w październiku 2026. Skok z 1.1.0 jest zamierzony – aktualizacje są wykrywane jak zwykle.",
		due_untyped: "typ nieznany: {names}",
		beta: "Beta",
		mains_beta: "Obserwuj urządzenia zasilane z sieci",
		mains_beta_hint: "Także urządzenia na zasilaniu sieciowym: lampy, gniazdka, rolety, termostaty … z dowolnej integracji. Pulse powie ci, gdy któreś przestanie być osiągalne albo ucichnie, choć zwykle zgłasza się regularnie. Urządzenia, które często same znikają (czuwanie, wyłączenie), Pulse zapamiętuje i nie robi z tego alarmu.",
		mains_devices: "Urządzenia zasilane z sieci",
		filter_mains: "Zasilane z sieci",
		mains_chip: "Sieć",
		mains_note: "Zasilane z sieci, bez baterii. Pulse sprawdza, czy jest osiągalne, a jeśli zgłasza się regularnie, czy nie ucichło.",
		texts: "Teksty",
		texts_hint: "Własne tytuły i treści powiadomień o jednym urządzeniu. Podsumowania zostają bez zmian.",
		tpl_failed: "Awaria",
		tpl_check: "Sprawdź",
		tpl_battery: "Bateria",
		tpl_recovered: "Znów działa",
		tpl_default: "Domyślny",
		tpl_custom: "Własny",
		tpl_title_field: "Tytuł",
		tpl_message_field: "Treść",
		tpl_vars: "Symbole zastępcze",
		tpl_vars_hint: "Dotknij, aby wstawić. {area} zostaje puste, gdy obszar jest już w nazwie; puste wartości znikają razem z „ · ”.",
		tpl_preview: "Podgląd",
		tpl_reset: "Użyj domyślnego",
		tpl_save: "Zapisz",
		new_unreachable_title: "Ważne urządzenia szybciej",
		new_unreachable_text: "Teraz ty decydujesz, jak długo ważne urządzenie może być nieosiągalne, zanim Pulse powie „Sprawdź”: w Ustawienia › Przypadki szczególne, 2, 5, 10 lub 20 minut.",
		new_often_title: "Coraz gorzej? Pulse to zauważa",
		new_often_text: "Gdy urządzenie sieciowe nagle traci połączenie znacznie częściej niż w poprzednim tygodniu, Pulse nie uznaje tego już za przyzwyczajenie: pokazuje „Często traci połączenie” i znów zgłasza awarię po dwóch godzinach.",
		new_rename_title: "Zmiana nazwy to nie oznaka życia",
		new_rename_text: "Zmiana nazwy urządzenia albo nazwy, ikony, obszaru, jednostki lub ID encji nie liczy się już jako zgłoszenie. Czujnik, który milczy od dni, nadal milczy po zmianie nazwy, także po restarcie.",
		new_snooze_title: "Przypomnij mi później",
		new_snooze_text: "„Przypomnij później” oferuje teraz jutro, za tydzień lub za miesiąc. Powiadomienia mają też „Przypomnij za tydzień”.",
		new_local_title: "Więcej urządzeń automatycznie",
		new_local_text: "Asystenci głosowi ESPHome, jak Home Assistant Voice PE, oraz koordynatory SMLIGHT są teraz obserwowane automatycznie. Koordynator na Wi-Fi nie jest już uznawany za utracony tylko dlatego, że jego Ethernet jest wyłączony.",
		new_mains_title: "Urządzenia zasilane z sieci są teraz włączone",
		new_mains_text: "Pulse obserwuje teraz także lampy, gniazdka i przełączniki na zasilaniu sieciowym, z dowolnej integracji. Urządzenia, które często są wyłączone, Pulse zapamiętuje. Wyłączysz to w Ustawieniach.",
		new_layout_title: "Bardziej przejrzyście",
		new_layout_text: "Obszary wyróżniają się na listach, a Ustawienia mają własną kartę: są tam urządzenia zasilane z sieci i Zigbee2MQTT, a Powiadomienia dotyczą już tylko powiadomień.",
		new_texts_title: "Twoje własne słowa",
		new_texts_text: "Zmień tytuł i treść każdego powiadomienia, z symbolami zastępczymi i podglądem.",
		new_labels_title: "Etykiety zamiast klikania",
		new_labels_text: "Wystarczy etykieta HA pulse_important lub pulse_ignore na urządzeniu. Powiadomienia podają teraz obszar.",
		new_languages_title: "Osiem języków",
		new_languages_text: "Pulse mówi teraz także po włosku, polsku i portugalsku, obok angielskiego, niemieckiego, francuskiego, hiszpańskiego i niderlandzkiego.",
		manual_title: "Dodane ręcznie",
		manual_add: "Dodaj urządzenie",
		manual_hint: "Kamery, głośniki, roboty sprzątające albo dowolne inne urządzenie, którego Pulse nie obserwuje sam. Pulse powie ci, gdy któreś przestanie być osiągalne; czy coś odtwarza, czeka czy jest wyłączone, nie ma znaczenia. Działa też z wyłączonymi urządzeniami zasilanymi z sieci.",
		manual_remove: "Usuń {name}",
		manual_added: "Pulse obserwuje teraz: {name}.",
		manual_removed: "Pulse już nie obserwuje: {name}.",
		manual_search: "Szukaj nazwy, obszaru lub integracji",
		manual_none: "Pulse obserwuje już każde urządzenie, które może.",
		manual_no_match: "Żadne urządzenie nie pasuje.",
		manual_loading: "Ładowanie urządzeń …",
		manual_chip: "Dodane ręcznie",
		manual_note: "Dodane ręcznie. Pulse sprawdza, czy jest osiągalne, a jeśli zgłasza się regularnie, czy nie ucichło.",
		battery_entity: "Czujnik baterii",
		battery_entity_none: "Brak",
		battery_entity_gone: "{name} (już nie istnieje)",
		battery_entity_hint: "Opcjonalnie: czujnik tego urządzenia, który podaje stan baterii (napięcie lub procenty). Jest tylko wyświetlany i niczego nie zmienia: bez statusu baterii, bez wykrywania wymiany.",
		new_manual_title: "Dodaj dowolne urządzenie",
		new_manual_text: "Kamery, głośniki Echo, roboty sprzątające albo dowolne urządzenie sieciowe: dodaj je w Ustawieniach, a Pulse powie ci, gdy któreś przestanie być osiągalne.",
		batch_title_replaced: "Zapisz wymianę baterii",
		batch_title_battery: "Ustawienia baterii dla kilku urządzeń",
		batch_day: "Data wymiany",
		batch_day_hint: "Wybierz dzień, w którym baterie naprawdę zostały włożone. Zgłoszenia od tego dnia liczą się dla nowych baterii.",
		batch_keep: "Bez zmian",
		batch_settings_hint: "Zastosowane zostanie tylko to, co tu zmienisz; reszta zostaje na każdym urządzeniu bez zmian.",
		batch_devices: "Urządzenia · wybrane: {count}",
		batch_search: "Szukaj nazwy, modelu lub obszaru",
		batch_all_model: "Wszystkie {model} (+{count})",
		batch_none: "Jeszcze brak urządzeń na baterie.",
		batch_next: "Dalej ({count})",
		batch_back: "Wstecz",
		batch_confirm_today: "Nowe baterie dziś w:",
		batch_confirm_day: "Nowe baterie z dnia {day} w:",
		batch_go_replaced: "Zapisz ({count})",
		batch_go_battery: "Zastosuj ({count})",
		batch_done_replaced: "Zapisano wymianę baterii, urządzenia: {count}",
		batch_done_battery: "Zastosowano ustawienia baterii, urządzenia: {count}",
		batch_menu: "Kilka",
		batch_menu_replaced: "Zapisz serię wymian…",
		batch_menu_battery: "Ustaw baterie dla kilku…",
		replaced_earlier: "Wymienione innego dnia…",
		group_snoozed: "Odłożone",
		group_off: "Celowo wyłączone",
		status_powered_off: "Wyłączone",
		status_season_off: "Przerwa sezonowa",
		season_off: "Przerwa sezonowa",
		season_off_hint: "Cisza, dopóki jest schowane. Pulse znów je obserwuje, gdy tylko się zgłosi.",
		season_off_done: "Przerwa sezonowa",
		season_on_done: "Znów obserwowane",
		power_switch: "Zasilane przez",
		power_switch_hint: "Gdy ten przełącznik jest wyłączony, cisza urządzenia nie jest problemem",
		power_switch_none: "Brak",
		power_switch_intro: "Gniazdko lub włącznik ścienny, z którego zasilane jest to urządzenie. Gdy jest wyłączony, Pulse niczego od urządzenia nie oczekuje, a czas wyłączenia nie wlicza się do jego rytmu.",
		power_switch_remove: "Bez przełącznika",
		power_switch_done: "Przełącznik połączony",
		power_switch_removed: "Przełącznik usunięty",
		labels_title: "Etykiety",
		labels_hint: "Ignoruj: nigdy nieobserwowane, jak pulse_ignore. Sezonowe: cisza, gdy jest schowane; gdy znów się zgłosi, Pulse je obserwuje, a gdy znów zniknie, potwierdzasz „Przerwa sezonowa”.",
		labels_none: "Utwórz etykiety w Home Assistant (Ustawienia, Obszary, etykiety i strefy) i przypisz je do urządzeń; potem wybierz tutaj, co oznaczają dla Pulse.",
		label_normal: "Normalna",
		label_ignore: "Ignoruj",
		label_seasonal: "Sezonowa",
		notes_import: "Uzupełnij z Battery Notes",
		notes_import_hint: "Typ, liczba i ostatnia wymiana dla urządzeń ({count}), tylko tam, gdzie Pulse jeszcze nic nie wie",
		notes_overwrite: "Przejmij wszystko z Battery Notes",
		notes_overwrite_hint: "Zastępuje też typy i liczby ustawione już w Pulse",
		notes_follow: "Śledź wymiany baterii",
		notes_follow_hint: "Wymiana zapisana w Battery Notes trafia też do Pulse",
		notes_done: "Battery Notes: przejęte typy: {types}, wymiany: {changes}",
		news_times_title: "Bicie serca w szczegółach",
		news_times_text: "Dotknij dnia w kalendarzu bicia serca urządzenia, aby zobaczyć, kiedy się zgłaszało, albo cofnij się o 14 dni zamiast 7. Blade kreski pokazują, kiedy było osiągalne, ale nie miało nic do zgłoszenia.",
		news_facets_title: "Typ baterii, model i producent",
		news_facets_text: "Grupuj, sortuj i filtruj listę urządzeń według typu baterii, modelu i nie tylko, a wszystko można łączyć. Wyszukiwanie znajduje też typy baterii.",
		news_rhythmbar_title: "Pasek rytmu w szczegółach",
		news_rhythmbar_text: "Urządzenie pokazuje teraz kolorowy pasek z listy nad kalendarzem siedmiu dni, w tych samych kolorach.",
		news_batch_title: "Baterie dla kilku urządzeń",
		news_batch_text: "W Urządzenia, Baterie: zapisz całą serię wymian z prawdziwą datą albo ustaw typ i liczbę dla wszystkich identycznych urządzeń naraz.",
		news_off_title: "Celowo wyłączone",
		news_off_text: "Połącz gniazdko, z którego zasilane jest urządzenie, albo nadaj mu etykietę sezonową: gdy jest wyłączone, Pulse milczy i nie wlicza tego czasu do jego rytmu.",
		news_later_title: "Odłożone czeka z boku",
		news_later_text: "Problem, który odłożysz, nie liczy się już jako wymagający uwagi. Czeka we własnej sekcji, aż nadejdzie czas przypomnienia.",
		news_notes_title: "Współpracuje z Battery Notes",
		news_notes_text: "Przejmij typy baterii, ich liczbę i ostatnią wymianę z Battery Notes, a wymiany zapisane tam pojawią się też w Pulse.",
		news_card_title: "Karta na pulpit",
		news_card_text: "Dodaj Pulse do dowolnego pulpitu: jako kafelek, przegląd urządzeń wymagających uwagi albo listę baterii do kupienia.",
		pause_1h: "Wstrzymaj na 1 godzinę",
		pause_4h: "Wstrzymaj na 4 godziny",
		pause_open_menu: "Wstrzymaj do wznowienia",
		pause_resume: "Wznów Pulse",
		pause_done: "Pulse jest wstrzymany",
		pause_resumed: "Pulse znów słucha",
		pause_until: "Wstrzymany do {when}",
		pause_open: "Wstrzymany do wznowienia",
		pause_text: "Bez powiadomień, także krytycznych, a ten czas nie liczy się jako cisza. Wstrzymane wiadomości wyjdą potem, chyba że urządzenie znów działa.",
		news_pause_title: "Przerwa na konserwację",
		news_pause_text: "Budujesz od nowa sieć Zigbee albo przenosisz router? Wstrzymaj Pulse w menu ⋮ lub przez pulse.pause: bez powiadomień, a ten czas nie liczy się jako cisza.",
		stock: "Zapas baterii",
		stock_intro: "Wpisz, ile masz zapasowych baterii. Pulse odejmuje je przy każdej wymianie i daje znać, kiedy trzeba dokupić. Akumulatory nie są liczone.",
		stock_none: "Nie liczone",
		stock_tap: "Dotknij, aby wpisać zapas",
		stock_ok: "Zapas wystarczy",
		stock_buy: "Dokupić",
		stock_spare: "{count} w zapasie",
		stock_count: "Licz",
		stock_stop: "Przestań liczyć",
		stock_reserve: "Rezerwa",
		stock_reserve_hint: "Tyle ma zostać po wymianach w najbliższych 8 tygodniach",
		stock_info: "{installed} w urządzeniach · {need} potrzebne w 8 tygodni",
		stock_devices: "Pokaż urządzenia z {type}",
		stock_batteries_one: "1 bateria",
		stock_batteries: "Baterie: {count}",
		stock_to_buy: "Kup {count}",
		stock_other: "Inny typ",
		stock_add: "Dodaj",
		stock_fewer: "Mniej",
		stock_more: "Więcej",
		change_title: "Wymiana baterii",
		change_delete: "Usuń ten wpis",
		change_delete_confirm: "Usunąć wymianę baterii z dnia {day} dla {name}? Wszystkie pozostałe wpisy zostają bez zmian.",
		change_delete_go: "Usuń",
		change_removed: "Wpis usunięty",
		change_moved: "Data poprawiona",
		change_gone: "Ten wpis już nie istnieje",
		changes_all: "Pokaż wszystkie ({count})",
		changes_hint: "Dotknij wpisu, aby poprawić jego datę lub go usunąć.",
		news_builtin_title: "Oznaki życia, które już są",
		news_builtin_text: "Ustawienia pokazują teraz, za ile urządzeń ZHA i Matter same ręczą. Widać więc, że nie trzeba tam nic włączać.",
		news_batterylabel_title: "Bateria w powiadomieniu",
		news_batterylabel_text: "Powiadomienia o baterii podają teraz baterię, na przykład „Łazienka · 2× AAA · Bateria 8 %”. {battery} działa też we własnych tekstach.",
		news_zhaevents_title: "Czujniki zalania w ZHA pozostają spokojne",
		news_zhaevents_text: "Urządzenia bateryjne w ZHA, które zgłaszają się tylko przy zdarzeniach, nie są już pokazywane jako awaria, dopóki ZHA je słyszy.",
		news_often_title: "Jedna zła noc to nie stan stały",
		news_often_text: "Urządzenie, które jednej nocy wciąż się rozłączało, przez tydzień pokazywało „Często traci połączenie”. Teraz znika to, gdy znów działa stabilnie, domyślnie po 24 godzinach. Ustawisz to w Powiadomieniach, w sekcji Przypadki szczególne.",
		news_reachable_title: "Osiągalne urządzenia nie wyglądają już na martwe",
		news_reachable_text: "Urządzenie, które rzadko coś zgłasza, na przykład zawór Tado, wyglądało na stronie urządzeń na martwe. Pasek pokazuje teraz bladym fioletem, kiedy było osiągalne. Wysokie kreski to nadal tylko prawdziwe zgłoszenia.",
		news_changes_title: "Poprawianie i usuwanie wymian baterii",
		news_changes_text: "Wymiana zapisana pod złym dniem albo tylko na próbę? W szczegółach urządzenia, w sekcji Wymiany baterii, dotknij wpisu, aby poprawić jego datę lub go usunąć. Wszystkie pozostałe wpisy zostają bez zmian.",
		news_nobattery_title: "Urządzenia bez baterii",
		news_nobattery_text: "Syrena lub czujnik zasilany przez USB zamiast baterii: ustaw rodzaj baterii na „Bez baterii (USB lub zasilacz)”. Pulse nadal go pilnuje i nie oczekuje już poziomu baterii.",
		news_recharge_title: "Akumulatory nie wchodzą do zapasu",
		news_recharge_text: "Akumulatory się ładuje, a nie kupuje, więc nie liczą się już do zapasu baterii ani do listy zakupów. Jeśli w IKEA PARASOLL, BADRING lub VALLHORN używasz zwykłych baterii, ustaw rodzaj na Alkaliczna. Nowość: rodzaj „Wbudowany akumulator”, a dotknięcie liczby urządzeń pokazuje, gdzie używany jest dany typ.",
		news_stock_title: "Zapas baterii",
		news_stock_text: "Wpisz zapasowe baterie w Przegląd > Zapas baterii. Pulse odejmuje je przy każdej wymianie, lista zakupów pokazuje tylko braki, a gdy jakiegoś typu zaczyna brakować, dostajesz powiadomienie.",
		stock_add_type: "Dodaj typ",
		stock_pick: "Wybierz",
		stock_other_type: "Inny …",
		sort_by: "Sortuj: {what}",
		sort_name: "Nazwa",
		sort_status: "Stan",
		sort_battery: "Poziom baterii",
		sort_last: "Ostatnie zgłoszenie",
		filter_menu: "Filtr",
		batch_menu_flags: "Oznacz lub ignoruj kilka",
		batch_title_flags: "Kilka urządzeń",
		batch_important: "Ważne",
		batch_watch: "Pod obserwacją",
		batch_flags_hint: "Urządzeń z etykietą Pulse w Home Assistant tu nie ma: o nich decyduje etykieta.",
		batch_go_flags: "Zmień urządzenia: {count}",
		batch_done_flags: "Zmienione urządzenia: {count}",
		mass_outage_title: "Urządzenia {integration} ucichły jednocześnie: {count}",
		mass_outage_text: "Prawdopodobnie nie chodzi o same urządzenia, tylko o to, co je łączy: mostek, koordynator lub hub. Sprawdź to najpierw.",
		why_title: "Dlaczego ten stan?",
		why_listens: "Pulse słucha wartości tego urządzenia (liczba: {count}). Każde prawdziwe zgłoszenie liczy się jako znak życia.",
		why_listens_one: "Pulse słucha jednej wartości tego urządzenia. Każde prawdziwe zgłoszenie liczy się jako znak życia.",
		why_exact: "Zigbee2MQTT oznacza czasem każdą wiadomość, więc liczą się też zgłoszenia bez nowej wartości.",
		why_via_yes: "{via} mówi, czy jest osiągalne. W tej chwili jest.",
		why_via_no: "{via} mówi, czy jest osiągalne. W tej chwili nie jest.",
		why_cloud: "Urządzenie w chmurze: chmura je odpytuje, więc liczą się tylko prawdziwe zmiany wartości, nie odpytania.",
		why_silence_reachable: "Cisza się nie liczy, dopóki jest osiągalne: może po prostu nie ma nic do zgłoszenia.",
		why_silence_mains: "Urządzenie sieciowe: tylko „niedostępne” liczy się jako brak, cisza nie.",
		why_silence_rhythm: "Zwykle zgłasza się {every}. Cisza liczy się, gdy trwa wyraźnie dłużej.",
		why_learning: "Pulse wciąż uczy się, jak często się zgłasza. Do tego czasu liczy się tylko długa cisza.",
		why_seasonal: "Sezonowe: gdy ucichnie, Pulse pyta, czy ma przerwę sezonową.",
		cloud_switch: "Urządzenie w chmurze",
		cloud_switch_hint: "Za znak życia uznawane są tylko zmiany wartości, nie odpytania chmury. Dla znanych integracji chmurowych Pulse ustawia to sam.",
		pause_date_menu: "Wstrzymaj do daty …",
		pause_date_title: "Wstrzymaj do daty",
		pause_date_label: "Wznów obserwację",
		pause_date_hint: "Brak powiadomień do początku tego dnia, najwyżej 30 dni. Wtedy przyjdzie to, co wstrzymano. Po przerwie trwającej dzień lub dłużej dostaniesz informację, że Pulse znowu czuwa.",
		pause_date_go: "Wstrzymaj",
		seasonal_areas_title: "Obszary sezonowe",
		seasonal_areas_hint: "Każde urządzenie w obszarze sezonowym jest sezonowe, jak z etykietą sezonową: gdy ucichnie, Pulse pyta, czy ma przerwę sezonową.",
		seasonal_areas_none: "W Home Assistant nie ma jeszcze obszarów.",
		weekly_summary: "Podsumowanie tygodnia",
		weekly_summary_hint: "Raz w tygodniu o porze codziennego podsumowania: ile urządzeń jest w rytmie, które Cię potrzebują, wymiany baterii i co wkrótce do wymiany. Nie w czasie wstrzymania Pulse.",
		weekly_day: "Dzień",
		news_listtools_title: "Filtrowanie, sortowanie, zmiana wielu",
		news_listtools_text: "Lista urządzeń filtruje według stanu, ważności lub baterii i sortuje według nazwy, stanu, poziomu baterii lub ostatniego zgłoszenia. Oznacz kilka urządzeń naraz jako ważne lub je zignoruj.",
		news_holiday_title: "Domek letniskowy i przerwa zimowa",
		news_holiday_text: "Wstrzymanie do daty, z informacją, gdy Pulse znowu czuwa, i cotygodniowym przypomnieniem przy wstrzymaniu bez końca. Całe obszary mogą być sezonowe, a podsumowanie tygodnia może przychodzić jako powiadomienie.",
		news_why_title: "Dlaczego ten stan?",
		news_why_text: "Szczegóły urządzenia wyjaśniają, czego słucha Pulse i kto ręczy za urządzenie. Urządzenia w chmurze można ustawić ręcznie, akumulatory Ring i Eufy liczą się jako wbudowane, a przegląd zwraca uwagę, gdy wiele urządzeń jednego mostka ucichnie naraz.",
		group_type: "typ baterii",
		group_model: "model urządzenia",
		sort_type: "Typ baterii",
		sort_model: "Model urządzenia",
		sort_area: "Obszar",
		facet_maker: "Producent",
		facet_status: "Pokaż",
		facet_any: "Wszystkie",
		type_missing: "Typ baterii nieustawiony",
		maker_missing: "Producent nieznany",
		model_missing: "Model nieznany",
		filter_title: "Filtruj urządzenia",
		filter_hint: "Filtry można łączyć. Każdy pokazuje tylko to, co zostawiają pozostałe.",
		filter_reset: "Usuń wszystkie filtry",
		filter_reset_short: "Wyczyść",
		filter_show: "Pokaż urządzenia: {count}",
		filter_show_one: "Pokaż 1 urządzenie",
		filter_count: "Urządzenia: {count} z {total}",
		collapse_all: "Zwiń wszystko",
		expand_all: "Rozwiń wszystko",
		picker_search: "Szukaj na liście",
		picker_none: "Nic nie pasuje do „{query}”."
	},
	pt: {
		title: "Pulse",
		subtitle: "Percebe quando um sensor a bateria fica em silêncio – só escuta e não gasta bateria.",
		tab_overview: "Visão geral",
		tab_devices: "Dispositivos",
		tab_notify: "Notificações",
		tab_options: "Configurações",
		options_hl1: "{count} dispositivos",
		options_hl1_one: "Um dispositivo",
		options_hl2: "O Pulse está escutando.",
		options_sub: "Escolha o que o Pulse monitora e o que ele lê além disso.",
		options_sub_mains: "{mains} deles na tomada. Escolha o que o Pulse monitora e o que ele lê além disso.",
		options_watch: "Monitorar",
		close: "Fechar",
		more: "Mais",
		loading: "Carregando o Pulse …",
		not_loaded: "O Pulse ainda não está configurado. Adicione a integração em Configurações → Dispositivos e serviços.",
		status_ok: "No ritmo",
		status_learning: "Aprendendo",
		status_watch: "Observando",
		status_check: "Verificar",
		status_failed: "Falhou",
		ignored: "Não monitorado",
		batteries: "Baterias",
		nothing_due: "Nada pendente",
		last_change: "Última troca",
		zigbee: "Zigbee2MQTT",
		zigbee_hint: "Carimbo de hora em cada mensagem – sem gasto extra de bateria.",
		zigbee_devices: "Dispositivos Zigbee",
		zigbee_sent: "Enviado ao Zigbee2MQTT",
		recipients: "Destinatários",
		quiet: "Horário de silêncio",
		off: "Desligado",
		replaced: "Bateria trocada",
		replaced_done: "Troca registrada",
		later: "Lembrar depois",
		later_24: "Lembrar amanhã",
		later_168: "Lembrar em uma semana",
		later_720: "Lembrar em um mês",
		later_done_24: "O Pulse vai lembrar você amanhã",
		later_done_168: "O Pulse vai lembrar você em uma semana",
		later_done_720: "O Pulse vai lembrar você em um mês",
		snoozed_until: "Lembra {when}",
		details: "Detalhes",
		ignore: "Não monitorado",
		label_set: "Definido pela etiqueta do Home Assistant “{label}”.",
		ignore_hint: "O Pulse deixa este dispositivo de lado.",
		ignored_done: "{name} não é mais monitorado",
		resume: "Monitorar de novo",
		undo: "Desfazer",
		search: "Pesquisar {count} dispositivos",
		search_one: "Pesquisar 1 dispositivo",
		group_by: "Agrupar por {what}",
		group_area: "área",
		group_status: "status",
		group_none: "Sem agrupamento",
		col_last: "Último sinal",
		no_area: "Sem área",
		no_results: "Nenhum dispositivo corresponde a “{query}”.",
		battery: "Bateria",
		voltage: "Tensão",
		battery_type: "Tipo",
		battery_count: "Quantidade",
		chemistry: "Química",
		chem_nimh: "Recarregável (NiMH)",
		chem_alkaline: "Alcalina",
		chem_lithium: "Lítio",
		chem_builtin: "Bateria recarregável integrada",
		stat_builtin: "Integrada",
		chem_none: "Sem bateria (USB ou tomada)",
		no_battery_note: "Sem bateria: funciona por USB ou com um adaptador de tomada. O Pulse continua a verificar se dá sinais e não espera nível de bateria.",
		chem_unknown: "Desconhecida",
		type_unknown: "Não definido",
		replaced_history: "Trocas de bateria",
		never_replaced: "Nenhuma troca registrada ainda",
		monitoring: "Monitoramento",
		important: "Dispositivo importante",
		important_hint: "Limites mais rígidos, “Verificar” chega na hora, falhas como alertas críticos se você quiser.",
		partner: "Dispositivo parceiro",
		partner_hint: "Costumam disparar juntos, por exemplo fechadura e sensor de porta. Se um ficar em silêncio, o Pulse percebe antes.",
		partner_gone: "Dispositivo removido",
		partner_none: "Nenhum",
		open_device: "Abrir página do dispositivo",
		just_now: "agora mesmo",
		minutes_ago: "há {n} min",
		hours_ago: "há {n} h",
		days_ago: "há {n} dias",
		day_ago: "ontem",
		every_minutes: "a cada {n} min",
		every_hours: "a cada {n} h",
		every_days: "a cada {n} dias",
		unknown: "—",
		reachable: "Acessível",
		today: "hoje",
		recipients_none: "Nenhum celular com o app Home Assistant nem serviço notify encontrado.",
		when: "Quando notificar",
		level_failed: "Falhou",
		level_check: "Verificar",
		level_battery: "Bateria acabando",
		level_now: "Na hora",
		level_daily: "Diariamente",
		level_off: "Desligado",
		times: "Horários",
		summary_time: "Resumo diário",
		quiet_from: "De",
		quiet_to: "Até",
		quiet_hint: "As notificações durante as horas de silêncio chegam depois. Falhas de dispositivos importantes chegam sempre, exceto se o Pulse estiver em pausa.",
		special: "Casos especiais",
		critical: "Alertas críticos",
		critical_hint: "Sensores de vazamento, detectores de fumaça, fechaduras – passam pelo modo silencioso e pelo foco",
		arrive: "Só quando alguém estiver em casa",
		recovered: "Quando um dispositivo voltar",
		try_it: "Experimentar",
		test: "Enviar notificação de teste",
		test_done: "Teste enviado para {count} celular(es)",
		test_none: "Nenhum destinatário selecionado",
		summary_now: "Enviar resumo agora",
		summary_sent: "Resumo enviado",
		summary_empty: "Nada para resumir no momento",
		show_welcome: "Mostrar boas-vindas",
		open_integration: "Configurações da integração",
		news_sleepy_title: "Dispositivos dormindo não contam mais como falha",
		news_sleepy_text: "Algumas integrações mostram como indisponível, nos intervalos, um sensor que só acorda a cada poucas horas. Enquanto ele der sinal no seu ritmo, isso não é mais um problema.",
		news_ends_title: "Avisos de bateria que somem sozinhos",
		news_ends_text: "“Nível de bateria ausente” desaparece quando a entidade de bateria é desativada. E depois de “Bateria trocada” o Pulse não espera mais um sinal de dispositivos que não têm nada a informar.",
		whats_new_title: "Novidades no Pulse {version}",
		welcome_rhythm_title: "Conhece cada ritmo",
		welcome_rhythm_text: "O Pulse já aprendeu com os últimos 10 dias com que frequência cada dispositivo dá sinal.",
		welcome_listen_title: "Só escuta",
		welcome_listen_text: "Ele nunca consulta um dispositivo. Isso não gasta bateria nem tráfego de rádio.",
		welcome_notify_title: "Avisa a tempo",
		welcome_notify_text: "O importante na hora, o resto uma vez por dia – com horário de silêncio.",
		welcome_zigbee_title: "Sinais de vida Zigbee",
		welcome_zigbee_text: "Deixe o Zigbee2MQTT adicionar um carimbo de hora a cada mensagem.",
		continue: "Continuar",
		version: "Versão {version}",
		today_cap: "Hoje",
		yesterday_cap: "Ontem",
		builtin_title: "Sinais de vida integrados",
		builtin_zha_hint: "O ZHA marca um dispositivo a bateria como indisponível 6 horas após a última mensagem. Até lá, conta como acessível. Nada para ativar.",
		builtin_matter_hint: "O Matter informa por si só se um dispositivo está acessível. Nada para ativar.",
		zigbee_active: "Ativo",
		zigbee_requested: "Solicitado",
		zigbee_confirm_title: "Ativar os sinais de vida Zigbee?",
		zigbee_confirm_text: "O Pulse ativa “last_seen” e “availability” no Zigbee2MQTT. Assim o Pulse também percebe sinais sem valor novo e detecta quedas de rádio mais cedo.",
		zigbee_confirm_side: "Dispositivos Zigbee que ficaram em silêncio passam a aparecer como indisponíveis no Home Assistant. Dispositivos a bateria não enviam nada a mais. Você pode desfazer isso a qualquer momento nas configurações do Zigbee2MQTT.",
		zigbee_confirm_go: "Ativar",
		cancel: "Cancelar",
		level_unreliable: "Recarregável – a porcentagem diz pouco, o Pulse observa o ritmo",
		replaced_undone: "Troca removida",
		filter_clear: "Remover filtro",
		filter_label: "Só: {what}",
		whats_new_all: "Todas as mudanças",
		replaced_now: "Registrar troca de bateria",
		battery_none_low: "Nenhuma fraca",
		battery_low_one: "1 fraca",
		battery_low_many: "{count} fracas",
		hero_all: "Todos os {count} dispositivos",
		hero_some: "{ok} de {total} dispositivos",
		hero_some_short: "{ok} de {total}",
		hero_beat: "estão no ritmo.",
		hero_beat_short: "no ritmo.",
		hero_one: "Seu único dispositivo",
		hero_beat_one: "está no ritmo.",
		hero_beat_off: "está em silêncio.",
		hero_learn1: "O Pulse",
		hero_learn2: "está aprendendo.",
		hero_none1: "Nenhum dispositivo",
		hero_none2: "a bateria ainda.",
		sent_silent_for: "{name} está em silêncio há {span}.",
		sent_silent_since: "{name} está em silêncio desde {day}.",
		sent_battery: "{name} vai precisar de bateria nova em breve.",
		sent_battery_low: "{name} precisa de bateria nova.",
		sent_unavailable: "{name} está inacessível.",
		sent_unavailable_often: "{name} cai o tempo todo.",
		sent_partner: "{name} está em silêncio enquanto {partner} está ativo.",
		sent_other: "{name}: {reason}",
		sent_more: "E mais {count}.",
		sent_all_good: "Todos os dispositivos dão sinal como de costume.",
		sent_learning: "O Pulse está aprendendo com que frequência cada dispositivo dá sinal.",
		span_minutes: "{n} minutos",
		span_hours: "{n} horas",
		span_hour: "1 hora",
		span_days: "{n} dias",
		span_day: "1 dia",
		yesterday: "ontem",
		flag_silent: "Em silêncio há {span}",
		flag_gone: "Inacessível há {span}",
		group_need: "Precisam de você",
		group_watch: "Observando",
		group_rhythm: "No ritmo",
		group_learning: "Aprendendo",
		monitor_head: "{count} dispositivos · 7 dias",
		monitor_head_one: "1 dispositivo · 7 dias",
		day_title: "Seu dia com o Pulse",
		day_to: "Para {names}",
		day_nobody: "Nenhum destinatário ainda",
		status_battery: "Bateria {level}%",
		new_battery: "Bateria nova",
		dh_silent: "Em silêncio há {span}.",
		dh_unavailable: "Inacessível.",
		dh_unavailable_for: "Inacessível há {span}.",
		dh_unavailable_often: "Cai o tempo todo.",
		dh_partner: "Em silêncio, parceiro ativo.",
		dh_battery: "Bateria em {level}%.",
		dh_learning: "Ainda aprendendo.",
		dh_ok: "No ritmo.",
		dh_ignored: "Não monitorado.",
		dh_watch: "Quieto demais.",
		detail_every: "Costuma dar sinal {every}. Último sinal {when}.",
		heartbeat_title: "Batimentos",
		heartbeat_days: "{days} dias",
		heartbeat_range: "Período",
		heartbeat_reach_legend: "Claro = acessível, sem sinais",
		heartbeat_hatch_legend: "Tracejado = sem dados",
		times_title: "Horários dos sinais",
		times_day: "{day}, sinais: {count}",
		times_none: "Nenhum sinal neste dia.",
		times_note: "Sinais com menos de {minutes} minutos de intervalo contam como um.",
		times_prev: "Dia anterior",
		times_next: "Dia seguinte",
		heartbeat_legend: "Traço = sinal · mais alto = vários",
		with_partner: "Com dispositivo parceiro",
		partner_quiet: "{partner} continua dando sinal – só {name} está em silêncio.",
		partner_both: "Os dois dão sinal como de costume.",
		stat_changed: "Trocada",
		welcome_head1: "O Pulse",
		welcome_head2: "escuta.",
		welcome_lead: "Todo dispositivo a bateria tem um ritmo. O Pulse o conhece – e percebe quando ele falha uma batida.",
		ignored_count: "{count} não monitorados",
		show_list: "Mostrar lista",
		device_settings: "Configurações",
		no_data_legend: "Sem dados – o Pulse não estava rodando",
		stat_rechargeable: "Recarregável · aproximado",
		set_head: "O Pulse dá notícias às {time}.",
		set_quiet: "Silêncio {start}–{end}.",
		set_no_quiet: "Sem horário de silêncio.",
		set_failed: "dispositivos com falha",
		set_check: "“Verificar”",
		set_battery: "baterias",
		set_group: "{names} {level}",
		set_level_now: "na hora",
		set_level_daily: "no resumo",
		set_level_off: "nunca",
		unit_volt: "{value} V",
		unit_millivolt: "{value} mV",
		unit_percent: "{value}%",
		battery_flag_low: "Fraca",
		battery_flag_ok: "OK",
		battery_count_type: "{count} × {type}",
		hour_label: "{h}:00",
		filter_empty: "Nenhum dispositivo neste filtro.",
		heartbeat_aria: "{count} sinais em {days} dias",
		replaced_undo_failed: "Não foi possível desfazer a troca",
		more_for: "Mais para {name}",
		z2m_base: "Tópico do Zigbee2MQTT",
		z2m_base_hint: "Tópico base do MQTT, o padrão é zigbee2mqtt. Só altere se o seu Zigbee2MQTT usar outro.",
		z2m_base_invalid: "Tópico inválido: não pode ficar vazio, sem # ou +, sem barra no início ou no fim.",
		on: "Ligado",
		advanced: "Tópico base",
		snooze_cancel: "Cancelar lembrete",
		snooze_cancelled: "Lembrete cancelado",
		read_only: "Só administradores podem fazer alterações.",
		levels_hint: "Falhou: em silêncio por muito mais tempo que o normal ou inacessível. Verificar: quieto demais ou bateria abaixo de 10%. “Observando” fica só no painel.",
		recipients_hint: "Celulares novos entram sozinhos até você mudar algo aqui. Outros serviços como Telegram, e-mail ou grupos só recebem avisos depois que você os ativa.",
		recovered_hint: "Também trocas de bateria detectadas.",
		arrive_hint: "As notificações esperam até que uma das pessoas selecionadas esteja em casa. Vale para todos os destinatários.",
		persons_none: "Nenhuma pessoa encontrada no Home Assistant.",
		learning_hint: "Ainda aprendendo: precisa de uns 7 sinais para conhecer o ritmo. Um dispositivo que só dá sinal quando é usado demora mais.",
		learning_one: "O Pulse ainda está conhecendo 1 dispositivo.",
		learning_many: "O Pulse ainda está conhecendo {count} dispositivos.",
		pill_learning: "Aprendendo",
		pill_waiting: "Aguardando",
		status_waiting: "Aguardando",
		dh_waiting: "Aguardando o primeiro sinal.",
		sent_waiting: "{name} está aguardando o primeiro sinal depois da troca de bateria.",
		day_line_summary: "Resumo {time}",
		day_line_quiet: "Silêncio das {start} às {end}",
		day_line_no_quiet: "Sem horário de silêncio",
		hero_need1: "{count} dispositivos",
		hero_need1_one: "Um dispositivo",
		hero_need: "precisam de você.",
		hero_need_one: "precisa de você.",
		hero_sub: "{ok} de {total} no ritmo.",
		sent_strays_since: "{name} quase não deu sinal desde {day}, o último {last}.",
		sent_strays_for: "{name} quase não deu sinal há {span}, o último {last}.",
		sent_startup: "{name} não deu sinal desde a reinicialização.",
		sent_pause: "{name} ainda não deu sinal desde a pausa.",
		sent_radio_only: "{name} está no ar, mas não envia valores.",
		sent_battery_missing: "{name} não informa mais a bateria.",
		flag_strays: "Quase nada há {span}",
		status_cloud: "Nuvem em silêncio",
		dh_strays: "Quase nada há {span}.",
		dh_cloud: "A nuvem não responde.",
		dh_startup: "Nenhum sinal desde a reinicialização.",
		dh_pause: "Sem sinal desde a pausa.",
		dh_radio_only: "No ar, sem valores.",
		dh_battery_missing: "Nível de bateria ausente.",
		forecast_too_short: "Observado por pouco tempo para uma previsão",
		forecast_flat: "A porcentagem quase não muda – ainda sem previsão",
		forecast_coarse: "Informa só em passos grandes – sem previsão",
		forecast_untrusted: "A porcentagem de uma recarregável diz muito pouco – sem previsão",
		forecast_noisy: "Os valores variam demais – sem previsão",
		forecast_days: "Só restam poucos dias",
		forecast_weeks: "Dura mais umas {lo}–{hi} semanas",
		forecast_months: "Dura mais uns {lo}–{hi} meses",
		forecast_years: "Dura mais uns {lo}–{hi} anos",
		due_line: "Vencem nas próximas 8 semanas: {items}",
		battery_due_many: "{count} vencem em breve",
		battery_due_one: "1 vence em breve",
		cloud_outage_one: "A nuvem de {name} não responde – 1 dispositivo afetado",
		cloud_outage_many: "A nuvem de {name} não responde – {count} dispositivos afetados",
		cloud_device: "Dispositivo na nuvem",
		important_badge: "Importante",
		mark_important: "Marcar como importante",
		unmark_important: "Não é mais importante",
		important_devices: "Dispositivos importantes",
		important_unreachable: "Dispositivo importante inacessível",
		after_minutes: "depois de {n} min",
		often_calm: "Muitas vezes inacessível termina",
		often_calm_after: "após {n} h estável",
		often_calm_week: "após 7 dias",
		filter_important: "Importantes",
		filter_battery: "Bateria",
		ignore_action: "Parar de monitorar",
		no_devices: "Nenhum dispositivo a bateria encontrado ainda.",
		connection_lost: "Conexão perdida – o Pulse mostra o último estado e está reconectando.",
		heartbeat_failed: "Não foi possível carregar os batimentos.",
		reload: "Recarregar",
		search_label: "Pesquisar dispositivos",
		health_title: "Contador de rádio",
		health_hint: "Detecta dispositivos que estão no ar, mas não enviam mais valores.",
		health_confirm_title: "Ativar o contador de rádio?",
		health_confirm_text: "O Pulse ativa a verificação de saúde (health) no Zigbee2MQTT. O Zigbee2MQTT passa a contar quantas vezes cada dispositivo transmite – assim o Pulse detecta dispositivos que continuam no ar, mas não enviam mais valores.",
		health_confirm_side: "Dispositivos a bateria não enviam nada a mais. Você pode desativar isso a qualquer momento no Zigbee2MQTT, em Settings.",
		partner_suggest: "Sugestão: {name}",
		partner_suggest_why: "muitas vezes ativos juntos",
		partner_accept: "Usar",
		partner_dismiss: "Descartar",
		new_forecast_title: "Previsão da bateria",
		new_forecast_text: "Cada dispositivo mostra mais ou menos quanto tempo a bateria ainda vai durar. A visão geral lista quais baterias vencem nas próximas semanas.",
		new_hero_title: "Problemas primeiro",
		new_hero_text: "Quando um dispositivo precisa de você, o título diz isso. Dispositivos importantes levam uma estrela.",
		new_radio_title: "No ar, sem valores",
		new_radio_text: "Com o contador de rádio do Zigbee2MQTT, o Pulse percebe quando um dispositivo ainda transmite, mas não mede mais nada.",
		new_cloud_title: "Calma nas quedas da nuvem",
		new_cloud_text: "Se uma nuvem parar de responder, você recebe um único resumo em vez de vários alertas. O Pulse também sugere dispositivos parceiros adequados.",
		new_calver_title: "Novos números de versão",
		new_calver_text: "A partir de agora as versões se leem ano.mês.lançamento: 26.10.4 é o quarto lançamento de outubro de 2026. O salto a partir de 1.1.0 é proposital – as atualizações são encontradas normalmente.",
		due_untyped: "tipo desconhecido: {names}",
		beta: "Beta",
		mains_beta: "Monitorar dispositivos na tomada",
		mains_beta_hint: "Também dispositivos na tomada: lâmpadas, plugues, persianas, termostatos … de qualquer integração. O Pulse avisa quando um deles não está mais acessível ou fica em silêncio, embora costume dar sinal regularmente. Dispositivos que muitas vezes somem sozinhos (standby, desligados) são aprendidos e não geram aviso.",
		mains_devices: "Dispositivos na tomada",
		filter_mains: "Na tomada",
		mains_chip: "Tomada",
		mains_note: "Alimentado pela tomada, sem bateria. O Pulse observa se está acessível e, se der sinal regularmente, se fica em silêncio.",
		texts: "Textos",
		texts_hint: "Seus próprios títulos e textos para notificações sobre um dispositivo. Os resumos ficam como estão.",
		tpl_failed: "Falhou",
		tpl_check: "Verificar",
		tpl_battery: "Bateria",
		tpl_recovered: "De volta",
		tpl_default: "Padrão",
		tpl_custom: "Personalizado",
		tpl_title_field: "Título",
		tpl_message_field: "Texto",
		tpl_vars: "Variáveis",
		tpl_vars_hint: "Toque para inserir. {area} fica vazio quando o cômodo já está no nome; valores vazios somem junto com o seu “ · ”.",
		tpl_preview: "Prévia",
		tpl_reset: "Usar padrão",
		tpl_save: "Salvar",
		new_unreachable_title: "Dispositivos importantes mais cedo",
		new_unreachable_text: "Agora é você quem decide quanto tempo um dispositivo importante pode ficar inacessível antes de o Pulse dizer “Verificar”, em Configurações › Casos especiais: 2, 5, 10 ou 20 minutos.",
		new_often_title: "Piorando? O Pulse percebe",
		new_often_text: "Se um dispositivo na tomada de repente cair muito mais vezes que na semana anterior, o Pulse não trata mais isso como hábito: mostra “Cai o tempo todo” e volta a informar a queda depois de duas horas.",
		new_rename_title: "Renomear não é sinal de vida",
		new_rename_text: "Renomear um dispositivo ou mudar nome, ícone, área, unidade ou ID de uma entidade não conta mais como sinal. Um sensor em silêncio há dias continua em silêncio depois de renomeado, também após uma reinicialização.",
		new_snooze_title: "Lembrar depois",
		new_snooze_text: "“Lembrar depois” agora oferece amanhã, em uma semana ou em um mês. As notificações também ganham “Lembrar em uma semana”.",
		new_local_title: "Mais dispositivos por conta própria",
		new_local_text: "Assistentes de voz ESPHome como o Home Assistant Voice PE e coordenadores SMLIGHT agora são monitorados por conta própria. Um coordenador no Wi-Fi não conta mais como sumido só porque a Ethernet dele está desligada.",
		new_mains_title: "Dispositivos na tomada agora ativados",
		new_mains_text: "O Pulse agora também monitora lâmpadas, plugues e interruptores na tomada, de qualquer integração. Dispositivos que ficam muito tempo desligados são aprendidos. Desative em Configurações.",
		new_layout_title: "Mais fácil de ler",
		new_layout_text: "Os cômodos se destacam nas listas, e as Configurações têm sua própria aba: dispositivos na tomada e o Zigbee2MQTT ficam lá agora, Notificações é só sobre notificações.",
		new_texts_title: "Suas próprias palavras",
		new_texts_text: "Altere o título e o texto de cada notificação, com variáveis e prévia.",
		new_labels_title: "Etiquetas em vez de cliques",
		new_labels_text: "Basta a etiqueta do HA pulse_important ou pulse_ignore em um dispositivo. As notificações agora citam o cômodo.",
		new_languages_title: "Oito idiomas",
		new_languages_text: "O Pulse agora também fala italiano, polonês e português, além de inglês, alemão, francês, espanhol e holandês.",
		manual_title: "Adicionados manualmente",
		manual_add: "Adicionar dispositivo",
		manual_hint: "Câmeras, caixas de som, robôs aspiradores ou qualquer outro dispositivo que o Pulse não monitora por conta própria. O Pulse avisa quando um deles não está mais acessível; se está tocando, ocioso ou desligado não importa. Funciona também com dispositivos na tomada que estão desligados.",
		manual_remove: "Remover {name}",
		manual_added: "{name} agora é monitorado.",
		manual_removed: "{name} não é mais monitorado.",
		manual_search: "Pesquisar nome, cômodo ou integração",
		manual_none: "O Pulse já monitora todos os dispositivos que pode.",
		manual_no_match: "Nenhum dispositivo corresponde.",
		manual_loading: "Carregando dispositivos …",
		manual_chip: "Adicionado manualmente",
		manual_note: "Adicionado manualmente. O Pulse observa se está acessível e, se der sinal regularmente, se fica em silêncio.",
		battery_entity: "Sensor de bateria",
		battery_entity_none: "Nenhum",
		battery_entity_gone: "{name} (não existe mais)",
		battery_entity_hint: "Opcional: um sensor deste dispositivo que informa a bateria (tensão ou porcentagem). Ele só é exibido e não muda nada: sem status de bateria, sem detecção de troca de bateria.",
		new_manual_title: "Adicione qualquer dispositivo",
		new_manual_text: "Câmeras, caixas Echo, robôs aspiradores ou qualquer dispositivo de rede: adicione em Configurações, e o Pulse avisa quando um deles não estiver mais acessível.",
		batch_title_replaced: "Registrar troca de bateria",
		batch_title_battery: "Configurações de bateria para vários dispositivos",
		batch_day: "Trocada em",
		batch_day_hint: "Escolha o dia em que as baterias foram realmente colocadas. Os sinais desde então contam para as baterias novas.",
		batch_keep: "Deixar como está",
		batch_settings_hint: "Só o que você mudar aqui é aplicado; todo o resto fica como está em cada dispositivo.",
		batch_devices: "Dispositivos · {count} escolhidos",
		batch_search: "Pesquisar nome, modelo ou cômodo",
		batch_all_model: "Todos os {model} (+{count})",
		batch_none: "Nenhum dispositivo a bateria ainda.",
		batch_next: "Continuar ({count})",
		batch_back: "Voltar",
		batch_confirm_today: "Baterias novas hoje em:",
		batch_confirm_day: "Baterias novas em {day} em:",
		batch_go_replaced: "Registrar para {count}",
		batch_go_battery: "Aplicar a {count}",
		batch_done_replaced: "Troca de bateria registrada para {count} dispositivos",
		batch_done_battery: "Configurações de bateria aplicadas a {count} dispositivos",
		batch_menu: "Vários",
		batch_menu_replaced: "Registrar uma rodada de baterias…",
		batch_menu_battery: "Definir bateria para vários…",
		replaced_earlier: "Trocada em um dia anterior…",
		group_snoozed: "Adiados",
		group_off: "Desligados de propósito",
		status_powered_off: "Desligado",
		status_season_off: "Fora de temporada",
		season_off: "Fora de temporada",
		season_off_hint: "Em silêncio enquanto está guardado. O Pulse volta a monitorá-lo assim que ele der sinal.",
		season_off_done: "Fora de temporada",
		season_on_done: "Monitorado de novo",
		power_switch: "Alimentado por",
		power_switch_hint: "Enquanto este interruptor estiver desligado, a falta do dispositivo não é notada",
		power_switch_none: "Nenhum",
		power_switch_intro: "A tomada inteligente ou o interruptor de parede ao qual este dispositivo está ligado. Enquanto estiver desligado, o Pulse não espera nada do dispositivo, e o tempo desligado fica fora do ritmo dele.",
		power_switch_remove: "Nenhum interruptor",
		power_switch_done: "Interruptor vinculado",
		power_switch_removed: "Interruptor removido",
		labels_title: "Etiquetas",
		labels_hint: "Ignorar: nunca monitorado, como pulse_ignore. Sazonal: em silêncio enquanto está guardado; quando volta a dar sinal o Pulse o monitora, e quando some de novo você confirma “Fora de temporada”.",
		labels_none: "Crie etiquetas no Home Assistant (Configurações, Áreas, etiquetas e zonas) e atribua aos dispositivos; depois escolha aqui o que elas significam para o Pulse.",
		label_normal: "Normal",
		label_ignore: "Ignorar",
		label_seasonal: "Sazonal",
		notes_import: "Preencher a partir do Battery Notes",
		notes_import_hint: "Tipo, quantidade e última troca para {count} dispositivos, só onde o Pulse ainda não sabe nada",
		notes_overwrite: "Trazer tudo do Battery Notes",
		notes_overwrite_hint: "Também substitui tipos e quantidades já definidos no Pulse",
		notes_follow: "Acompanhar trocas de bateria",
		notes_follow_hint: "Uma troca registrada no Battery Notes também é registrada no Pulse",
		notes_done: "Battery Notes: {types} tipos, {changes} trocas importadas",
		news_times_title: "Os batimentos em detalhe",
		news_times_text: "Toque num dia no calendário de batimentos de um dispositivo para ver quando ele enviou sinais, ou veja 14 dias em vez de 7. As marcas claras mostram quando estava acessível, mas não tinha nada a informar.",
		news_facets_title: "Tipo de pilha, modelo e fabricante",
		news_facets_text: "Agrupe, ordene e filtre a lista de dispositivos por tipo de pilha, modelo e mais, e combine tudo. A pesquisa também encontra tipos de pilha.",
		news_rhythmbar_title: "A barra de ritmo no detalhe",
		news_rhythmbar_text: "Um dispositivo mostra agora a barra colorida da lista acima do calendário de sete dias, com as mesmas cores.",
		news_batch_title: "Baterias para vários dispositivos",
		news_batch_text: "Em Dispositivos, Baterias: registre uma rodada inteira de baterias com a data real, ou defina tipo e quantidade para todos os dispositivos iguais de uma vez.",
		news_off_title: "Desligados de propósito",
		news_off_text: "Vincule a tomada à qual um dispositivo está ligado, ou dê a ele uma etiqueta sazonal: enquanto estiver desligado, o Pulse fica quieto e deixa esse tempo fora do ritmo dele.",
		news_later_title: "Adiado fica de lado",
		news_later_text: "Um problema que você adiou não conta mais como algo que precisa de você. Ele espera na sua própria seção até o lembrete vencer.",
		news_notes_title: "Funciona com o Battery Notes",
		news_notes_text: "Traga tipos de bateria, quantidades e a última troca do Battery Notes, e as trocas registradas lá também aparecem no Pulse.",
		news_card_title: "Um cartão para seus painéis",
		news_card_text: "Adicione o Pulse a qualquer painel: como bloco, como visão geral dos dispositivos que precisam de você ou como lista de compras de baterias.",
		pause_1h: "Pausar por 1 hora",
		pause_4h: "Pausar por 4 horas",
		pause_open_menu: "Pausar até eu retomar",
		pause_resume: "Retomar o Pulse",
		pause_done: "O Pulse está pausado",
		pause_resumed: "O Pulse voltou a escutar",
		pause_until: "Pausado até {when}",
		pause_open: "Pausado até você retomar",
		pause_text: "Nenhum aviso, nem os críticos, e esse tempo não conta como silêncio. O que ficou retido sai depois, a menos que o dispositivo volte a funcionar.",
		news_pause_title: "Pausa para manutenção",
		news_pause_text: "Vai refazer a rede Zigbee ou mudar o roteador de lugar? Pause o Pulse no menu ⋮ ou com pulse.pause: nenhum aviso, e esse tempo não conta como silêncio.",
		stock: "Estoque de baterias",
		stock_intro: "Informe quantas baterias de reserva você tem. O Pulse desconta a cada troca de bateria e avisa quando é hora de comprar mais. As recarregáveis não são contadas.",
		stock_none: "Não contado",
		stock_tap: "Toque para informar seu estoque",
		stock_ok: "Estoque suficiente",
		stock_buy: "Comprar mais",
		stock_spare: "{count} em estoque",
		stock_count: "Contar",
		stock_stop: "Parar de contar",
		stock_reserve: "Reserva",
		stock_reserve_hint: "Quantas devem sobrar depois das trocas das próximas 8 semanas",
		stock_info: "{installed} nos dispositivos · {need} necessárias em 8 semanas",
		stock_devices: "Mostrar dispositivos com {type}",
		stock_batteries_one: "1 pilha",
		stock_batteries: "{count} pilhas",
		stock_to_buy: "Comprar {count}",
		stock_other: "Outro tipo",
		stock_add: "Adicionar",
		stock_fewer: "Menos",
		stock_more: "Mais",
		change_title: "Troca de bateria",
		change_delete: "Eliminar esta entrada",
		change_delete_confirm: "Eliminar a troca de pilha de {day} de {name}? Todas as outras entradas ficam como estão.",
		change_delete_go: "Eliminar",
		change_removed: "Entrada eliminada",
		change_moved: "Data corrigida",
		change_gone: "Esta entrada já não existe",
		changes_all: "Mostrar todas ({count})",
		changes_hint: "Toque numa entrada para corrigir a data ou eliminá-la.",
		news_builtin_title: "Sinais de vida que já existem",
		news_builtin_text: "As definições mostram agora por quantos dispositivos o ZHA e o Matter respondem por si, para veres que aí não há nada a ativar.",
		news_batterylabel_title: "A pilha na notificação",
		news_batterylabel_text: "As notificações de bateria indicam agora a pilha, por exemplo «Casa de banho · 2× AAA · Bateria a 8 %». {battery} também funciona nos teus próprios textos.",
		news_zhaevents_title: "Sensores de fugas no ZHA ficam calmos",
		news_zhaevents_text: "Dispositivos a pilhas no ZHA que só comunicam eventos já não aparecem como avariados enquanto o ZHA ainda os ouve.",
		news_often_title: "Uma noite má não é para sempre",
		news_often_text: "Um dispositivo que caiu várias vezes numa noite mostrava \"Muitas vezes inacessível\" durante uma semana. Agora termina assim que volta a funcionar estável, por padrão após 24 horas. Ajuste em Notificações, Casos especiais.",
		news_reachable_title: "Dispositivos acessíveis já não parecem mortos",
		news_reachable_text: "Um dispositivo que raramente comunica, como uma válvula Tado, parecia morto na página de dispositivos. A barra mostra agora em violeta claro quando esteve acessível. As barras altas continuam a ser apenas comunicações reais.",
		news_changes_title: "Corrigir ou eliminar trocas de bateria",
		news_changes_text: "Registou uma troca no dia errado ou só para testar? No detalhe do dispositivo, em Trocas de pilha, toque numa entrada para corrigir a data ou eliminá-la. Todas as outras entradas ficam como estão.",
		news_nobattery_title: "Dispositivos sem bateria",
		news_nobattery_text: "Uma sirene ou um sensor que funciona por USB em vez de pilhas: define o tipo de bateria como «Sem bateria (USB ou tomada)». O Pulse continua a vigiá-lo e já não espera um nível de bateria.",
		news_recharge_title: "As recarregáveis ficam fora do stock",
		news_recharge_text: "As pilhas recarregáveis carregam-se, não se compram: já não contam no stock nem na lista de compras. Se usas pilhas descartáveis no IKEA PARASOLL, BADRING ou VALLHORN, define a química como Alcalina. Novo: a química \"Bateria recarregável integrada\", e um toque no número de dispositivos mostra onde cada tipo é usado.",
		news_stock_title: "Estoque de baterias",
		news_stock_text: "Informe suas baterias de reserva em Visão geral > Estoque de baterias. O Pulse desconta a cada troca, a lista de compras mostra só o que falta, e você é avisado quando um tipo está acabando.",
		stock_add_type: "Adicionar um tipo",
		stock_pick: "Escolher",
		stock_other_type: "Outro …",
		sort_by: "Ordenar: {what}",
		sort_name: "Nome",
		sort_status: "Estado",
		sort_battery: "Nível da bateria",
		sort_last: "Último sinal",
		filter_menu: "Filtrar",
		batch_menu_flags: "Marcar ou ignorar vários",
		batch_title_flags: "Vários dispositivos",
		batch_important: "Importante",
		batch_watch: "Monitorado",
		batch_flags_hint: "Dispositivos com uma etiqueta do Pulse no Home Assistant ficam de fora: a etiqueta decide por eles.",
		batch_go_flags: "Alterar {count} dispositivos",
		batch_done_flags: "{count} dispositivos alterados",
		mass_outage_title: "{count} dispositivos de {integration} em silêncio ao mesmo tempo",
		mass_outage_text: "Provavelmente não são os dispositivos, mas o que os conecta: uma ponte, coordenador ou hub. Verifique isso primeiro.",
		why_title: "Por que este estado?",
		why_listens: "O Pulse escuta {count} valores deste dispositivo. Cada sinal real conta como sinal de vida.",
		why_listens_one: "O Pulse escuta um valor deste dispositivo. Cada sinal real conta como sinal de vida.",
		why_exact: "O Zigbee2MQTT carimba cada mensagem, então sinais sem valor novo também contam.",
		why_via_yes: "{via} informa se ele está acessível. Agora está.",
		why_via_no: "{via} informa se ele está acessível. Agora não está.",
		why_cloud: "Dispositivo na nuvem: a nuvem o consulta, então só contam mudanças reais de valor, não as consultas.",
		why_silence_reachable: "O silêncio não conta enquanto ele estiver acessível: talvez simplesmente não tenha nada a informar.",
		why_silence_mains: "Dispositivo na tomada: só “indisponível” conta como ausente, o silêncio não.",
		why_silence_rhythm: "Costuma dar sinal {every}. O silêncio conta quando dura claramente mais.",
		why_learning: "O Pulse ainda está aprendendo com que frequência ele dá sinal. Até lá, só um silêncio longo conta.",
		why_seasonal: "Sazonal: se ficar em silêncio, o Pulse pergunta se está em pausa de temporada.",
		cloud_switch: "Dispositivo na nuvem",
		cloud_switch_hint: "Só mudanças de valor contam como sinais de vida, não as consultas da nuvem. Nas integrações de nuvem conhecidas o Pulse define isso sozinho.",
		pause_date_menu: "Pausar até uma data …",
		pause_date_title: "Pausar até uma data",
		pause_date_label: "Vigiar de novo em",
		pause_date_hint: "Nenhuma notificação até esse dia começar, no máximo 30 dias. O que ficou retido chega então. Depois de uma pausa de um dia ou mais, você recebe um aviso de que o Pulse voltou a vigiar.",
		pause_date_go: "Pausar",
		seasonal_areas_title: "Áreas sazonais",
		seasonal_areas_hint: "Cada dispositivo de uma área sazonal conta como sazonal, como com uma etiqueta sazonal: se ficar em silêncio, o Pulse pergunta se está em pausa de temporada.",
		seasonal_areas_none: "Ainda não há áreas no Home Assistant.",
		weekly_summary: "Resumo semanal",
		weekly_summary_hint: "Uma vez por semana, no horário do resumo diário: quantos dispositivos estão no ritmo, quais precisam de você, trocas de bateria e o que vence em breve. Não enquanto o Pulse estiver pausado.",
		weekly_day: "Dia",
		news_listtools_title: "Filtrar, ordenar, alterar vários",
		news_listtools_text: "A lista de dispositivos filtra por estado, importância ou bateria e ordena por nome, estado, nível da bateria ou último sinal. Marque vários dispositivos como importantes ou ignore-os de uma vez.",
		news_holiday_title: "Casa de férias e pausa de inverno",
		news_holiday_text: "Pausa até uma data, com um aviso quando o Pulse volta a vigiar e um lembrete semanal para uma pausa sem fim. Áreas inteiras podem ser sazonais, e um resumo semanal pode chegar como notificação.",
		news_why_title: "Por que este estado?",
		news_why_text: "O detalhe do dispositivo explica o que o Pulse escuta e quem responde pelo dispositivo. Dispositivos na nuvem podem ser definidos à mão, baterias Ring e Eufy contam como embutidas e a visão geral avisa quando muitos dispositivos de uma mesma ponte ficam em silêncio ao mesmo tempo.",
		group_type: "tipo de bateria",
		group_model: "modelo do dispositivo",
		sort_type: "Tipo de bateria",
		sort_model: "Modelo do dispositivo",
		sort_area: "Área",
		facet_maker: "Fabricante",
		facet_status: "Mostrar",
		facet_any: "Todos",
		type_missing: "Tipo de bateria não definido",
		maker_missing: "Fabricante desconhecido",
		model_missing: "Modelo desconhecido",
		filter_title: "Filtrar dispositivos",
		filter_hint: "Os filtros se combinam. Cada um só oferece o que os outros deixam.",
		filter_reset: "Remover todos os filtros",
		filter_reset_short: "Limpar",
		filter_show: "Mostrar {count} dispositivos",
		filter_show_one: "Mostrar 1 dispositivo",
		filter_count: "{count} de {total} dispositivos",
		collapse_all: "Recolher tudo",
		expand_all: "Expandir tudo",
		picker_search: "Pesquisar na lista",
		picker_none: "Nada corresponde a “{query}”."
	}
};
function N(e, t, n = {}) {
	return (Je[e.slice(0, 2).toLowerCase()] ?? qe)[t].replace(/\{(\w+)\}/g, (e, t) => t in n ? String(n[t]) : e);
}
// src/facets.ts
var Ye = [
	"type",
	"maker",
	"model"
], Xe = {
	type: null,
	maker: null,
	model: null
}, Ze = "\0builtin", Qe = "\0none", P = "\0missing", $e = "", et = {
	[Ze]: 1,
	[Qe]: 2,
	[P]: 3
}, tt = {
	type: "type_missing",
	maker: "maker_missing",
	model: "model_missing"
}, nt = new Intl.Collator(void 0, {
	numeric: !0,
	sensitivity: "base"
});
function rt(e) {
	return e.mains || e.battery.chemistry === "none" ? Qe : e.battery.chemistry === "builtin" ? Ze : e.battery.type?.trim() || P;
}
function it(e, t) {
	if (t === "type") return rt(e);
	let n = e.manufacturer?.trim() ?? "";
	if (t === "maker") return n || P;
	let r = e.model?.trim() ?? "";
	return r ? `${n}${$e}${r}` : P;
}
function at(e, t, n) {
	if (n === P) return N(e, tt[t]);
	if (n === Ze) return N(e, "chem_builtin");
	if (n === Qe) return N(e, "chem_none");
	if (t !== "model") return n;
	let [r = "", i = ""] = n.split($e);
	return !r || i.toLowerCase().startsWith(r.toLowerCase()) ? i : `${r} ${i}`;
}
function ot(e, t, n) {
	return (et[t] ?? 0) - (et[n] ?? 0) || nt.compare(at("en", e, t), at("en", e, n)) || (t < n ? -1 : +(t > n));
}
function st(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let e of t) {
		let t = it(e, n), i = r.get(t);
		i ? i.push(e) : r.set(t, [e]);
	}
	return [...r.entries()].sort(([e], [t]) => ot(n, e, t)).map(([t, r]) => ({
		key: t,
		label: at(e, n, t),
		devices: r
	}));
}
function ct(e, t) {
	let n = Ye.filter((e) => t[e] !== null);
	return n.length ? e.filter((e) => n.every((n) => it(e, n) === t[n])) : e;
}
function lt(e, t, n, r) {
	let i = st(e, ct(t, {
		...n,
		[r]: null
	}), r).map((e) => ({
		key: e.key,
		label: e.label,
		count: e.devices.length
	})), a = n[r];
	return a !== null && !i.some((e) => e.key === a) && i.unshift({
		key: a,
		label: at(e, r, a),
		count: 0
	}), i;
}
function ut(e, t) {
	let n = rt(t);
	if (n === Ze) return N(e, "stat_builtin");
	if (n === Qe || n === P) return "";
	let r = t.battery.count ?? 1;
	return r > 1 ? N(e, "battery_count_type", {
		count: r,
		type: n
	}).replaceAll(" ", "\xA0") : n;
}
function dt(e) {
	let t = rt(e);
	return t in et ? "" : t.toLowerCase();
}
function ft(e, t) {
	let n = t.trim().toLowerCase().split(/\s+/).filter(Boolean);
	if (!n.length) return e;
	let r = new Set(e.map(dt));
	return e.filter((e) => {
		let t = [
			e.name,
			e.area,
			e.manufacturer,
			e.model
		].map((e) => e?.toLowerCase() ?? ""), i = dt(e);
		return n.every((e) => t.some((t) => t.includes(e)) || (r.has(e) ? i === e : i.includes(e)));
	});
}
// src/logic.ts
function F(e) {
	let t = null;
	return (...n) => {
		if (t !== null && t.args.length === n.length && t.args.every((e, t) => Object.is(e, n[t]))) return t.value;
		let r = e(...n);
		return t = {
			args: n,
			value: r
		}, r;
	};
}
var I = {
	ok: 0,
	learning: 0,
	watch: 1,
	check: 2,
	failed: 3
};
function L(e) {
	return e === "failed" ? "crit" : e === "check" || e === "watch" ? "warn" : e === "learning" ? "muted" : "ok";
}
function R(e) {
	return e.ignored || z(e) ? "muted" : L(e.status);
}
function z(e) {
	return !e.ignored && e.reason_key === "cloud_outage";
}
function pt(e) {
	return {
		ok: "status_ok",
		learning: "status_learning",
		watch: "status_watch",
		check: "status_check",
		failed: "status_failed"
	}[e];
}
function B(e) {
	return e.filter((e) => !e.ignored);
}
function mt(e) {
	return B(e).filter((e) => I[e.status] >= 2 && !z(e) && !gt(e)).sort((e, t) => I[t.status] - I[e.status] || e.name.localeCompare(t.name));
}
function V(e) {
	return e.reason_key === "powered_off" || e.reason_key === "season_off";
}
function ht(e) {
	return e.reason_key === "season_off" ? "status_season_off" : "status_powered_off";
}
function gt(e) {
	return e.snooze_until !== null && e.snooze_until !== void 0;
}
function _t(e) {
	return B(e).filter((e) => I[e.status] >= 2 && !z(e) && gt(e)).sort((e, t) => (e.snooze_until ?? 0) - (t.snooze_until ?? 0) || e.name.localeCompare(t.name));
}
function vt(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of B(e)) {
		let e = r.area ?? t, i = n.get(e) ?? [];
		i.push(r), n.set(e, i);
	}
	return [...n.entries()].sort(([e], [n]) => e === t ? 1 : n === t ? -1 : e.localeCompare(n)).map(([e, t]) => ({
		area: e,
		devices: t.sort((e, t) => e.name.localeCompare(t.name))
	}));
}
function yt(e, t, n, r) {
	if (t === null) return N(e, "unknown");
	let i = Math.max(0, n - t);
	if (i < 60) return N(e, "just_now");
	let a = Math.round(i / 60);
	if (a < 60) return N(e, "minutes_ago", { n: a });
	let o = Math.round(i / 3600), s = H(n, r) - H(t, r);
	return o < 24 || s < 1 ? N(e, "hours_ago", { n: o }) : s === 1 ? N(e, "day_ago") : N(e, "days_ago", { n: s });
}
function bt(e, t) {
	return t === null ? N(e, "unknown") : t < 3600 ? N(e, "every_minutes", { n: Math.max(1, Math.round(t / 60)) }) : t < 172800 ? N(e, "every_hours", { n: Math.round(t / 3600) }) : N(e, "every_days", { n: Math.round(t / 86400) });
}
function xt(e) {
	let t = e.filter((e) => e !== null && e > 0).sort((e, t) => e - t);
	if (!t.length) return e.map((e) => e === null ? null : 0);
	let n = t[Math.min(t.length - 1, Math.floor(t.length * .9))] ?? 1;
	return e.map((e) => e === null ? null : Math.min(1, e / n));
}
var St = /* @__PURE__ */ new Map();
function Ct(e) {
	let t = e ?? "", n = St.get(t);
	if (n) return n;
	let r = new Intl.DateTimeFormat("en-US", {
		year: "numeric",
		month: "numeric",
		day: "numeric",
		hour: "numeric",
		minute: "numeric",
		hourCycle: "h23",
		...Et(e)
	});
	return St.set(t, r), r;
}
var wt = /* @__PURE__ */ new Map();
function Tt(e) {
	if (!e) return;
	let t = wt.get(e);
	if (t === void 0) {
		try {
			new Intl.DateTimeFormat("en-US", { timeZone: e }), t = !0;
		} catch {
			t = !1;
		}
		wt.set(e, t);
	}
	return t ? e : void 0;
}
function Et(e) {
	let t = Tt(e);
	return t ? { timeZone: t } : {};
}
function Dt(e, t) {
	let n = {
		year: 1970,
		month: 1,
		day: 1,
		hour: 0,
		minute: 0
	};
	for (let r of Ct(t).formatToParts(/* @__PURE__ */ new Date(e * 1e3))) {
		let e = Number(r.value);
		r.type === "year" ? n.year = e : r.type === "month" ? n.month = e : r.type === "day" ? n.day = e : r.type === "hour" ? n.hour = e % 24 : r.type === "minute" && (n.minute = e);
	}
	return n;
}
function H(e, t) {
	let n = Dt(e, t);
	return Date.UTC(n.year, n.month - 1, n.day) / 864e5;
}
function Ot(e, t) {
	let n = Dt(e, t);
	return n.hour + n.minute / 60;
}
function kt(e) {
	return At(e.day_starts, e.strip_start, e.strip_days);
}
function At(e, t, n) {
	return Array.isArray(e) && e.length === n + 1 && e.every((t, n) => typeof t == "number" && (n === 0 || t > e[n - 1])) ? e.filter((e) => typeof e == "number") : Array.from({ length: n + 1 }, (e, n) => t + n * 86400);
}
function jt(e, t, n) {
	let r = new Intl.DateTimeFormat(e, {
		weekday: "short",
		...Et(n)
	}), i = Math.max(0, t.length - 1);
	return Array.from({ length: i }, (n, a) => a === i - 1 ? N(e, "today") : r.format(/* @__PURE__ */ new Date(((t[a] ?? 0) + (t[a + 1] ?? 0)) / 2 * 1e3)));
}
function Mt(e) {
	return `repeat(${Math.max(1, e.length - 1)}, minmax(0, 1fr))`;
}
function Nt(e, t) {
	let n = t.length - 1, r = t[0];
	if (n <= 0 || r === void 0 || e < r) return -1;
	for (let r = 0; r < n; r++) {
		let n = t[r] ?? 0, i = t[r + 1] ?? n;
		if (e < i) {
			let t = (i - n) / 12;
			return r * 12 + Math.min(11, Math.floor((e - n) / t));
		}
	}
	return n * 12;
}
function Pt(e, t) {
	let n = t.length - 1, r = t[0];
	if (n <= 0 || r === void 0 || e <= r) return 0;
	for (let r = 0; r < n; r++) {
		let i = t[r] ?? 0, a = t[r + 1] ?? i;
		if (e < a) return (r + (e - i) / (a - i)) / n;
	}
	return 1;
}
function Ft(e, t, n, r) {
	let i = t - e;
	if (i <= 0) return [];
	let a = /* @__PURE__ */ new Map();
	for (let o = e; o < t; o += 3600) {
		let t = Math.round(Ot(o, r));
		n.includes(t) && !a.has(t) && a.set(t, (o - e) / i);
	}
	return n.flatMap((e) => {
		let t = a.get(e);
		return t === void 0 ? [] : [t];
	});
}
function It(e, t, n) {
	return new Intl.DateTimeFormat(e, {
		day: "numeric",
		month: "long",
		year: "numeric",
		...Et(n)
	}).format(/* @__PURE__ */ new Date(t * 1e3));
}
function Lt(e) {
	if (e === "12" || e === "am_pm") return "12";
	if (e === "24") return "24";
}
function U(e, t, n, r, i) {
	let a = Math.abs(H(n, r) - H(t, r)), o = a === 0 ? {} : a < 6 ? { weekday: "short" } : {
		day: "2-digit",
		month: "2-digit"
	}, s = i ? { hourCycle: i === "12" ? "h12" : "h23" } : {};
	return new Intl.DateTimeFormat(e, {
		...o,
		hour: "numeric",
		minute: "2-digit",
		...s,
		...Et(r)
	}).format(/* @__PURE__ */ new Date(t * 1e3));
}
function Rt(e, t) {
	let n = t.manual_battery, r = t.battery_entity;
	return !t.manual || !n || !r || !(t.battery_choices ?? []).some((e) => e.entity_id === r && !e.gone) ? null : n.voltage === null ? n.level === null ? N(e, "unknown") : N(e, "unit_percent", { value: Math.round(n.level) }) : zt(e, n.voltage);
}
function zt(e, t) {
	return Math.abs(t) >= 1e3 ? N(e, "unit_volt", { value: new Intl.NumberFormat(e, {
		minimumFractionDigits: 2,
		maximumFractionDigits: 2
	}).format(t / 1e3) }) : N(e, "unit_millivolt", { value: Math.round(t) });
}
function Bt(e) {
	let t = e.trim();
	return !t || t.includes("#") || t.includes("+") || t.startsWith("/") || t.endsWith("/") ? null : t;
}
function Vt(e, t) {
	return B(e).filter((e) => e.id !== t.id).sort((e, t) => e.name.localeCompare(t.name));
}
var Ht = [
	"area",
	"status",
	"type",
	"model",
	"none"
], Ut = [
	"failed",
	"check",
	"watch",
	"learning",
	"ok"
];
function Wt(e, t, n, r) {
	return t === "none" ? [{
		area: "",
		devices: [...e].sort((e, t) => e.name.localeCompare(t.name))
	}] : t === "area" ? vt(e, r) : t === "type" || t === "model" ? st(n, B(e), t).map((e) => ({
		area: e.label,
		key: e.key,
		devices: e.devices.sort((e, t) => e.name.localeCompare(t.name))
	})) : Ut.map((t) => ({
		area: N(n, pt(t)),
		devices: B(e).filter((e) => e.status === t).sort((e, t) => e.name.localeCompare(t.name))
	})).filter((e) => e.devices.length > 0);
}
function Gt(e) {
	let t = [];
	for (let e = 0; e < 1440; e += 30) t.push(`${String(Math.floor(e / 60)).padStart(2, "0")}:${String(e % 60).padStart(2, "0")}`);
	return e && !t.includes(e) && t.push(e), t.sort();
}
function Kt(e) {
	let t = null;
	for (let n of e) {
		let e = n.battery.replaced.at(-1);
		e !== void 0 && (t === null || e > t.at) && (t = {
			device: n,
			at: e
		});
	}
	return t;
}
function qt(e, t) {
	return e > 120 || e > 24 && t > .5;
}
function Jt(e, t = []) {
	return B(e).filter((e) => t.includes(e.id) || e.battery.flag && e.battery.low || I[e.status] >= 1 && (e.reason_key ?? "").startsWith("battery")).sort((e, t) => e.name.localeCompare(t.name));
}
function Yt(e, t) {
	return t === "ignored" ? N(e, "ignored") : t === "important" ? N(e, "filter_important") : t === "battery" ? N(e, "filter_battery") : t === "mains" ? N(e, "filter_mains") : N(e, pt(t));
}
function Xt(e, t, n = []) {
	return t === null ? e : t === "ignored" ? e.filter((e) => e.ignored) : t === "important" ? B(e).filter((e) => e.critical) : t === "battery" ? Jt(e, n) : t === "mains" ? B(e).filter((e) => e.mains && !e.manual) : B(e).filter((e) => e.status === t);
}
function Zt(e) {
	return B(e).filter((e) => e.critical).length;
}
function Qt(e, t, n, r) {
	let i = H(n, r) - H(t, r);
	if (i === 0) return N(e, "today_cap");
	if (i === 1) return N(e, "yesterday_cap");
	let a = Dt(t, r).year === Dt(n, r).year;
	return new Intl.DateTimeFormat(e, {
		day: "numeric",
		month: "short",
		...a ? {} : { year: "numeric" },
		...Et(r)
	}).format(/* @__PURE__ */ new Date(t * 1e3));
}
function $t(e) {
	return !e.ignored && I[e.status] >= 2;
}
var en = [
	{
		value: "later_24",
		hours: 24,
		done: "later_done_24"
	},
	{
		value: "later_168",
		hours: 168,
		done: "later_done_168"
	},
	{
		value: "later_720",
		hours: 720,
		done: "later_done_720"
	}
];
function tn(e) {
	return en.find((t) => t.value === e) ?? null;
}
var nn = /* @__PURE__ */ new Set(["battery_low", "battery_low_flag"]);
function rn(e) {
	let t = e.battery, n = t.flag && t.low || t.trusted && t.level !== null && t.level <= 20;
	return nn.has(e.reason_key ?? "") || n;
}
function an(e, t) {
	return t === e.critical_auto ? null : t;
}
function on(e, t) {
	return t.length ? {
		label: N(e, t.length === 1 ? "battery_low_one" : "battery_low_many", { count: t.length }),
		value: t.join(", "),
		tone: "warn"
	} : {
		label: N(e, "battery_none_low"),
		value: "",
		tone: "ok"
	};
}
function sn(e) {
	return e?.is_admin === !0;
}
function cn(e) {
	return e.silence_from === void 0 ? e.last_activity : e.silence_from;
}
function ln(e) {
	return typeof e.silence_start == "number" ? e.silence_start : cn(e);
}
function un(e) {
	return e.ignored || I[e.status] < 1 || e.reason_key !== "unavailable" && e.reason_key !== "unavailable_usual" ? null : typeof e.unavailable_since == "number" ? e.unavailable_since : null;
}
function dn(e) {
	return R(e) === "ok" ? e.reached ?? [] : [];
}
function fn(e, t, n) {
	return e.some(([e, r]) => t * n >= e && (t + 1) * n <= r);
}
function pn(e, t, n, r, i) {
	if ($t(t) && gt(t) && t.snooze_until) return N(e, "snoozed_until", { when: U(e, t.snooze_until, n, r, i) });
	let a = un(t);
	return a === null ? W(t) && t.last_activity !== null ? U(e, t.last_activity, n, r, i) : t.last_activity === null && t.reason_key === "ok_reachable" ? N(e, "reachable") : yt(e, t.last_activity, n, r) : U(e, a, n, r, i);
}
function mn(e) {
	return typeof e.strays == "number" && e.strays > 0 ? e.strays : 0;
}
function hn(e) {
	return !e.ignored && e.reason_key === "waiting_first";
}
var gn = /* @__PURE__ */ new Set([
	"silent",
	"silent_new",
	"unavailable",
	"unavailable_usual",
	"unavailable_often",
	"partner",
	"radio_only"
]), _n = /* @__PURE__ */ new Set(["silent", "silent_new"]);
function vn(e, t) {
	let n = Math.max(0, t);
	if (Math.round(n / 60) < 60) return N(e, "span_minutes", { n: Math.max(1, Math.round(n / 60)) });
	if (Math.round(n / 3600) < 48) {
		let t = Math.round(n / 3600);
		return t <= 1 ? N(e, "span_hour") : N(e, "span_hours", { n: t });
	}
	let r = Math.round(n / 86400);
	return r <= 1 ? N(e, "span_day") : N(e, "span_days", { n: r });
}
function yn(e, t, n, r) {
	let i = H(n, r) - H(t, r);
	return i === 1 ? N(e, "yesterday") : i >= 2 && i <= 6 ? new Intl.DateTimeFormat(e, {
		weekday: "long",
		...Et(r)
	}).format(/* @__PURE__ */ new Date(t * 1e3)) : null;
}
function W(e) {
	return !e.ignored && I[e.status] >= 1 && ln(e) !== null && _n.has(e.reason_key ?? "");
}
function bn(e) {
	return I[e.status] >= 1 && gn.has(e.reason_key ?? "");
}
function xn(e, t, n, r = "") {
	return {
		line1: e,
		line1Short: e,
		line2: t,
		line2Short: t,
		tone: n,
		sub: r
	};
}
function Sn(e, t) {
	let n = B(t), r = n.filter((e) => e.status !== "learning");
	if (!n.length) return xn(N(e, "hero_none1"), N(e, "hero_none2"), "accent");
	if (!r.length) return xn(N(e, "hero_learn1"), N(e, "hero_learn2"), "accent");
	let i = r.filter((e) => bn(e) || z(e)).length, a = r.length - i, o = mt(r), s = o.some((e) => e.status === "failed") ? "crit" : "warn";
	if (r.length === 1) {
		let t = N(e, "hero_one");
		return o.length ? xn(t, N(e, "hero_need_one"), s) : xn(t, N(e, i ? "hero_beat_off" : "hero_beat_one"), i ? "plain" : "accent");
	}
	let c = N(e, "hero_sub", {
		ok: a,
		total: r.length
	});
	if (o.length) {
		let t = o.length === 1;
		return xn(t ? N(e, "hero_need1_one") : N(e, "hero_need1", { count: o.length }), N(e, t ? "hero_need_one" : "hero_need"), s, c);
	}
	let l = N(e, "hero_beat"), u = N(e, "hero_beat_short");
	if (!i) {
		let t = N(e, "hero_all", { count: r.length });
		return {
			line1: t,
			line1Short: t,
			line2: l,
			line2Short: u,
			tone: "accent",
			sub: ""
		};
	}
	return {
		line1: N(e, "hero_some", {
			ok: a,
			total: r.length
		}),
		line1Short: N(e, "hero_some_short", {
			ok: a,
			total: r.length
		}),
		line2: l,
		line2Short: u,
		tone: "plain",
		sub: ""
	};
}
var Cn = "\0";
function G(e, t, n, r) {
	let [i = "", a = ""] = N(e, t, {
		...r,
		name: Cn
	}).split(Cn);
	return {
		before: i,
		name: n.name,
		after: a,
		tone: L(n.status)
	};
}
function wn(e, t, n, r) {
	let i = B(t).filter((e) => I[e.status] >= 1 && !z(e) && !(I[e.status] >= 2 && gt(e))).sort((e, t) => I[t.status] - I[e.status] || e.name.localeCompare(t.name)), a = mt(t).length, o = B(t), s = o.some(z), c = o.filter((e) => e.status === "learning" && !V(e)).length, l = c ? Tn(e, c) : "";
	if (!i.length) return {
		mentions: [],
		more: 0,
		text: c > 0 && c === o.length ? N(e, "sent_learning") : [c < o.length && !s ? N(e, "sent_all_good") : "", l].filter(Boolean).join(" ")
	};
	let u = i.slice(0, 2).map((t) => {
		let i = t.reason_key ?? "", a = ln(t);
		if (_n.has(i) && a !== null && mn(t) > 0) {
			let i = yn(e, a, n, r), o = yt(e, t.last_activity, n, r).replace(/\.$/, "");
			return i ? G(e, "sent_strays_since", t, {
				day: i,
				last: o
			}) : G(e, "sent_strays_for", t, {
				span: vn(e, n - a),
				last: o
			});
		}
		if (_n.has(i) && a !== null) {
			let i = yn(e, a, n, r);
			return i ? G(e, "sent_silent_since", t, { day: i }) : G(e, "sent_silent_for", t, { span: vn(e, n - a) });
		}
		return i === "waiting_first" ? G(e, "sent_waiting", t, {}) : i === "battery_low" ? G(e, "sent_battery_low", t, {}) : i === "battery_soon" ? G(e, "sent_battery", t, {}) : i === "unavailable" || i === "unavailable_usual" ? G(e, "sent_unavailable", t, {}) : i === "unavailable_often" ? G(e, "sent_unavailable_often", t, {}) : i === "startup_waiting" ? G(e, "sent_startup", t, {}) : i === "pause_waiting" ? G(e, "sent_pause", t, {}) : i === "radio_only" ? G(e, "sent_radio_only", t, {}) : i === "battery_missing" ? G(e, "sent_battery_missing", t, {}) : i === "partner" ? G(e, "sent_partner", t, { partner: t.partner_name ?? "" }) : G(e, "sent_other", t, { reason: t.reason });
	}), d = Math.max(0, (a || i.length) - u.length);
	return {
		mentions: u,
		more: d,
		text: [d ? N(e, "sent_more", { count: d }) : "", l].filter(Boolean).join(" ")
	};
}
function Tn(e, t) {
	return t === 1 ? N(e, "learning_one") : N(e, "learning_many", { count: t });
}
var En = {
	need: "group_need",
	snoozed: "group_snoozed",
	off: "group_off",
	watch: "group_watch",
	rhythm: "group_rhythm",
	learning: "group_learning"
};
function Dn(e) {
	return En[e];
}
function On(e) {
	let t = B(e), n = (e, t) => e.name.localeCompare(t.name);
	return [
		{
			key: "need",
			devices: mt(t)
		},
		{
			key: "snoozed",
			devices: _t(t)
		},
		{
			key: "watch",
			devices: t.filter((e) => e.status === "watch" || z(e)).sort(n)
		},
		{
			key: "rhythm",
			devices: t.filter((e) => e.status === "ok").sort(n)
		},
		{
			key: "off",
			devices: t.filter(V).sort(n)
		},
		{
			key: "learning",
			devices: t.filter((e) => e.status === "learning" && !V(e)).sort(n)
		}
	].filter((e) => e.devices.length > 0);
}
function kn(e, t, n) {
	let r = un(t);
	if (r !== null) return N(e, "flag_gone", { span: vn(e, n - r) });
	let i = ln(t);
	return !W(t) || i === null ? null : N(e, mn(t) ? "flag_strays" : "flag_silent", { span: vn(e, n - i) });
}
function An(e, t, n) {
	return t.ignored ? "" : kn(e, t, n) || (hn(t) ? N(e, "pill_waiting") : V(t) ? N(e, ht(t)) : t.status === "learning" ? N(e, "pill_learning") : "");
}
function jn(e, t, n) {
	if (t.ignored) return {
		text: N(e, "ignored"),
		tone: "muted"
	};
	if (z(t)) return {
		text: N(e, "status_cloud"),
		tone: "muted"
	};
	if (hn(t)) return {
		text: N(e, "status_waiting"),
		tone: "warn"
	};
	if ($t(t) && gt(t)) return {
		text: N(e, pt(t.status)),
		tone: "muted"
	};
	let r = t.battery.level;
	if (t.status === "watch" && t.reason_key?.startsWith("battery") && r !== null) return {
		text: N(e, "status_battery", { level: Math.round(r) }),
		tone: "warn"
	};
	if (I[t.status] >= 1) return {
		text: N(e, pt(t.status)),
		tone: L(t.status)
	};
	if (V(t)) return {
		text: N(e, ht(t)),
		tone: "muted"
	};
	if (t.status === "learning") return {
		text: N(e, "status_learning"),
		tone: "muted"
	};
	let i = t.battery.replaced.at(-1);
	return i !== void 0 && n - i < 172800 ? {
		text: N(e, "new_battery"),
		tone: "ok"
	} : null;
}
function Mn(e, t) {
	if (t <= 0 || e.length <= t) return e;
	let n = Math.ceil(e.length / t), r = [];
	for (let t = 0; t < e.length; t += n) {
		let i = e.slice(t, t + n);
		r.push(i.every((e) => e === null) ? null : i.reduce((e, t) => e + (t ?? 0), 0));
	}
	return r;
}
function Nn(e) {
	let [t = "0", n = "0"] = e.split(":");
	return Number(t) + Number(n) / 60;
}
function Pn(e, t) {
	let n = Nn(e), r = Nn(t);
	return n === r ? [] : n < r ? [[n, r]] : [[0, r], [n, 24]];
}
function Fn(e, t, n) {
	if (t.ignored) return {
		text: N(e, "dh_ignored"),
		tone: "muted"
	};
	let r = t.reason_key ?? "", i = ln(t);
	if (W(t) && i !== null) return {
		text: I[t.status] >= 2 ? N(e, mn(t) ? "dh_strays" : "dh_silent", { span: vn(e, n - i) }) : N(e, "dh_watch"),
		tone: L(t.status)
	};
	if (z(t)) return {
		text: N(e, "dh_cloud"),
		tone: "muted"
	};
	if (hn(t)) return {
		text: N(e, "dh_waiting"),
		tone: "warn"
	};
	if (r === "startup_waiting") return {
		text: N(e, "dh_startup"),
		tone: "warn"
	};
	if (r === "pause_waiting") return {
		text: N(e, "dh_pause"),
		tone: "warn"
	};
	if (r === "radio_only") return {
		text: N(e, "dh_radio_only"),
		tone: L(t.status)
	};
	if (r === "battery_missing") return {
		text: N(e, "dh_battery_missing"),
		tone: L(t.status)
	};
	if (r === "unavailable" || r === "unavailable_usual") {
		let r = un(t);
		return {
			text: r === null ? N(e, "dh_unavailable") : N(e, "dh_unavailable_for", { span: vn(e, n - r) }),
			tone: L(t.status)
		};
	}
	return r === "unavailable_often" ? {
		text: N(e, "dh_unavailable_often"),
		tone: L(t.status)
	} : r === "partner" ? {
		text: N(e, "dh_partner"),
		tone: L(t.status)
	} : r.startsWith("battery") && t.battery.level !== null ? {
		text: N(e, "dh_battery", { level: Math.round(t.battery.level) }),
		tone: L(t.status)
	} : V(t) ? {
		text: N(e, ht(t)),
		tone: "muted"
	} : t.status === "learning" ? {
		text: N(e, "dh_learning"),
		tone: "muted"
	} : {
		text: N(e, "dh_ok"),
		tone: "accent"
	};
}
function In(e, t, n, r, i) {
	return W(t) && t.typical !== null && t.last_activity !== null ? N(e, "detail_every", {
		every: bt(e, t.typical).replace(/\.$/, ""),
		when: U(e, t.last_activity, n, r, i)
	}) : t.status === "learning" && !t.ignored && !V(t) ? N(e, "learning_hint") : t.reason;
}
function Ln(e, t, n) {
	return W(t) && !bn(n) ? N(e, "partner_quiet", {
		partner: n.name,
		name: t.name
	}) : !bn(t) && !bn(n) ? N(e, "partner_both") : "";
}
var Rn = [7, 14];
function zn(e, t) {
	let n = e.knownFrom[t];
	if (n === void 0 || n <= e.start) return e.noData;
	let r = e.noData.flatMap(([e, t]) => t > n ? [[Math.max(e, n), t]] : []);
	return [[e.start, n], ...r];
}
function Bn(e) {
	return e.length <= 7 ? e : e.map((t, n) => (e.length - 1 - n) % 2 ? "" : t);
}
function Vn(e) {
	let t = Reflect.get(Object(e), "times"), n = Reflect.get(Object(e), "merge_seconds");
	return Array.isArray(t) ? {
		times: t.filter((e) => typeof e == "number"),
		mergeSeconds: typeof n == "number" ? n : 0
	} : null;
}
function Hn(e) {
	return typeof e == "object" && e ? Object.entries(e) : [];
}
function Un(e) {
	return Array.isArray(e) && e.length === 2 && typeof e[0] == "number" && typeof e[1] == "number";
}
function Wn(e) {
	return Array.isArray(e) ? e.filter(Un) : [];
}
function Gn(e, t) {
	return t.length < 2 ? [] : e.map(([e, n]) => [Pt(e, t), Pt(n, t)]).filter(([e, t]) => t > e);
}
function Kn(e) {
	return Array.isArray(e) && e.every((e) => e === null || typeof e == "number");
}
function qn(e) {
	return Array.isArray(e) && e.every(Kn);
}
function Jn(e) {
	if (typeof e != "object" || !e) return null;
	let t = Reflect.get(e, "start"), n = Reflect.get(e, "days"), r = Reflect.get(e, "bin_minutes"), i = Reflect.get(e, "devices");
	if (typeof t != "number" || typeof n != "number" || typeof r != "number" || r <= 0 || typeof i != "object" || !i) return null;
	let a = {};
	for (let [e, t] of Object.entries(i)) qn(t) && (a[e] = t);
	let o = {};
	for (let [t, n] of Hn(Reflect.get(e, "strips"))) Kn(n) && (o[t] = n);
	let s = {};
	for (let [t, n] of Hn(Reflect.get(e, "reached"))) s[t] = Wn(n);
	let c = {};
	for (let [t, n] of Hn(Reflect.get(e, "known_from"))) typeof n == "number" && (c[t] = n);
	return {
		start: t,
		days: n,
		binMinutes: r,
		dayStarts: At(Reflect.get(e, "day_starts"), t, n),
		devices: a,
		noData: Wn(Reflect.get(e, "no_data")),
		strips: o,
		reached: s,
		knownFrom: c
	};
}
function Yn(e, t, n) {
	let r = n * 60, i = [];
	return t <= 0 || e.forEach((e, n) => {
		e && i.push({
			at: (n + .5) * r / t,
			count: e
		});
	}), i;
}
function Xn(e) {
	return e >= 3 ? 22 : e === 2 ? 18 : 12;
}
var Zn = 2;
function Qn(e, t) {
	let n = un(e);
	if (n !== null && t.length >= 2) {
		let e = Nt(n, t);
		return e < 0 ? 0 : e + 1;
	}
	let r = cn(e);
	if (!W(e) || r === null || t.length < 2) return -1;
	if (typeof e.silence_start == "number") {
		let n = Nt(e.silence_start, t);
		return n < 0 ? 0 : n + 1;
	}
	let i = t.length - 1, a = ((t[i] ?? 0) - (t[0] ?? 0)) / (i * 12), o = Nt(r, t);
	if (o < 0) return 0;
	let s = [];
	e.strip.forEach((e, t) => {
		e && t <= o && s.push(t);
	});
	let c = Math.max(3, Math.ceil(3 * (e.typical ?? 0) / a));
	for (let e = s.length - 2; e >= 0 && s.length - 1 - e <= Zn; e--) {
		let t = s[e], n = s[e + 1];
		if (t === void 0 || n === void 0) break;
		if (n - t - 1 >= c) return t + 1;
	}
	return o + 1;
}
function $n(e, t, n, r) {
	let i = cn(e);
	if (!W(e) || i === null) return -1;
	let a = r * 60, o = -1;
	return t.forEach((e, t) => {
		let r = n[t], i = n[t + 1];
		r !== void 0 && i !== void 0 && e.forEach((e, t) => {
			e && (o = Math.max(o, Math.min(i, r + (t + 1) * a)));
		});
	}), Math.max(i, o);
}
var er = {
	now: "set_level_now",
	daily: "set_level_daily",
	off: "set_level_off"
};
function tr(e, t) {
	let n = t.quiet;
	return [N(e, "day_line_summary", { time: t.summary_time }), n.enabled ? N(e, "day_line_quiet", {
		start: n.start,
		end: n.end
	}) : N(e, "day_line_no_quiet")].join(" · ");
}
function nr(e) {
	let t = Reflect.get(e.arrive_home, "persons");
	if (Array.isArray(t)) return t.filter((e) => typeof e == "string");
	let n = Reflect.get(e.arrive_home, "person");
	return typeof n == "string" ? [n] : [];
}
function rr(e, t) {
	let n = t.quiet, r = {
		failed: "set_failed",
		check: "set_check",
		battery: "set_battery"
	}, i = /* @__PURE__ */ new Map();
	for (let n of [
		"failed",
		"check",
		"battery"
	]) {
		let a = t.levels[n];
		i.set(a, [...i.get(a) ?? [], N(e, r[n])]);
	}
	let a = new Intl.ListFormat(e, { type: "conjunction" }), o = [...i].map(([t, n]) => N(e, "set_group", {
		names: a.format(n),
		level: N(e, er[t])
	})).join(", "), s = `${o.charAt(0).toUpperCase()}${o.slice(1)}.`;
	return {
		line1: N(e, "set_head", { time: t.summary_time }),
		line2: n.enabled ? N(e, "set_quiet", {
			start: n.start,
			end: n.end
		}) : N(e, "set_no_quiet"),
		sub: s
	};
}
function ir(e, t, n) {
	let r = t > e ? [[e, t]] : [];
	for (let [e, t] of n) r = r.flatMap(([n, r]) => {
		if (t <= n || e >= r) return [[n, r]];
		let i = [];
		return e > n && i.push([n, e]), t < r && i.push([t, r]), i;
	});
	return r;
}
var ar = {
	too_short: "forecast_too_short",
	flat: "forecast_flat",
	coarse: "forecast_coarse",
	untrusted: "forecast_untrusted",
	noisy: "forecast_noisy"
};
function or(e, t, n) {
	if (!t) return n && n in ar ? N(e, ar[n]) : "";
	let r = Math.max(0, Math.min(t.days_min, t.days_max)), i = Math.max(t.days_min, t.days_max);
	if (i <= 10) return N(e, "forecast_days");
	let a = (e) => {
		let t = Math.max(1, Math.floor(r / e));
		return {
			lo: t,
			hi: Math.max(t + 1, Math.ceil(i / e))
		};
	};
	return i <= 70 ? N(e, "forecast_weeks", a(7)) : i <= 540 ? N(e, "forecast_months", a(30.44)) : N(e, "forecast_years", a(365.25));
}
function sr(e, t) {
	if (!t?.length) return "";
	let n = /* @__PURE__ */ new Map(), r = [];
	for (let e of t) e.type ? n.set(e.type, (n.get(e.type) ?? 0) + Math.max(1, e.count ?? 1)) : r.push(e.name);
	let i = [...n.entries()].sort(([e, t], [n, r]) => r - t || e.localeCompare(n)).map(([t, n]) => N(e, "battery_count_type", {
		count: n,
		type: t
	}));
	return r.length && i.push(N(e, "due_untyped", { names: r.join(", ") })), N(e, "due_line", { items: i.join(", ") });
}
function cr(e) {
	let t = e.replaceAll("_", " ").trim();
	return t ? `${t.charAt(0).toUpperCase()}${t.slice(1)}` : e;
}
function lr(e, t) {
	return (t ?? []).filter((e) => e.count > 0).map((t) => N(e, t.count === 1 ? "cloud_outage_one" : "cloud_outage_many", {
		name: t.integration,
		count: t.count
	}));
}
function ur(e) {
	return e.partner || e.ignored ? [] : (e.partner_suggestions ?? []).slice(0, 1);
}
var dr = 2e3, fr = 6e4;
function pr(e) {
	return Math.min(Math.max(e, dr) * 2, fr);
}
var mr = " · ";
function hr(e, t, n) {
	return e.replace(/\{(\w+)\}/g, (e, r) => n.includes(r) ? t[r] ?? "" : e).split("\n").map((e) => e.split(mr).filter((e) => e.trim()).join(mr)).join("\n").trim();
}
function gr(e) {
	if (!e.type) return null;
	let t = e.count ?? 1;
	return t <= 1 ? e.type : `${t}× ${e.type}`;
}
function _r(e) {
	if (!e) return {};
	let t = e.area && !e.name.toLocaleLowerCase().includes(e.area.toLocaleLowerCase()) ? e.area : null;
	return {
		name: e.name,
		area: t,
		reason: e.reason,
		battery: gr(e.battery),
		model: e.model,
		manufacturer: e.manufacturer,
		integration: e.integration
	};
}
function vr(e) {
	return typeof e == "string" && e !== "" ? e : null;
}
function yr(e) {
	if (typeof e != "object" || !e) return [];
	let t = Reflect.get(e, "devices");
	if (!Array.isArray(t)) return [];
	let n = [];
	for (let e of t) {
		if (typeof e != "object" || !e) continue;
		let t = Reflect.get(e, "id"), r = Reflect.get(e, "name");
		if (typeof t != "string" || typeof r != "string") continue;
		let i = vr(Reflect.get(e, "integration")) ?? "";
		n.push({
			id: t,
			name: r,
			area: vr(Reflect.get(e, "area")),
			manufacturer: vr(Reflect.get(e, "manufacturer")),
			model: vr(Reflect.get(e, "model")),
			integration: i,
			integration_name: vr(Reflect.get(e, "integration_name")) ?? i,
			icon: vr(Reflect.get(e, "icon")) ?? "mdi:devices"
		});
	}
	return n;
}
function br(e, t) {
	let n = t.toLocaleLowerCase().split(/\s+/).filter(Boolean);
	return n.length ? e.filter((e) => {
		let t = [
			e.name,
			e.area,
			e.integration_name,
			e.integration,
			e.manufacturer,
			e.model
		].filter(Boolean).join(" ").toLocaleLowerCase();
		return n.every((e) => t.includes(e));
	}) : e;
}
function xr(e) {
	return [e.area, e.integration_name ?? cr(e.integration)].filter(Boolean).join(" · ");
}
function Sr(e) {
	return e.filter((e) => e.manual).sort((e, t) => e.name.localeCompare(t.name));
}
function Cr(e) {
	return e.filter((e) => e.mains !== !0 && !e.ignored).sort((e, t) => e.name.localeCompare(t.name));
}
function wr(e) {
	return e.model ? `${e.manufacturer ?? ""}\u0000${e.model}` : null;
}
function Tr(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let r of e) {
		let e = wr(r);
		if (e === null) continue;
		let i = n.get(e) ?? {
			key: e,
			label: r.model ?? "",
			ids: [],
			missing: 0
		};
		i.ids.push(r.id), t.has(r.id) || (i.missing += 1), n.set(e, i);
	}
	return [...n.values()].filter((e) => e.missing > 0 && e.ids.length > 1 && e.ids.some((e) => t.has(e))).sort((e, t) => t.missing - e.missing || e.label.localeCompare(t.label));
}
function K(e, t) {
	let n = new Intl.DateTimeFormat("en-CA", {
		timeZone: t,
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).formatToParts(/* @__PURE__ */ new Date(e * 1e3)), r = (e) => n.find((t) => t.type === e)?.value ?? "";
	return `${r("year")}-${r("month")}-${r("day")}`;
}
function Er(e, t) {
	let n = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e);
	if (!n || e > t) return null;
	if (e === t) return;
	let r = new Date(Number(n[1]), Number(n[2]) - 1, Number(n[3]), 12).getTime() / 1e3;
	return Number.isFinite(r) ? r : null;
}
function Dr(e, t, n, r) {
	return e !== t && e >= r && Er(e, n) !== null;
}
function Or(e, t) {
	let n = t.toLocaleLowerCase().split(/\s+/).filter(Boolean);
	return n.length ? e.filter((e) => {
		let t = [
			e.name,
			e.device,
			e.area,
			e.entity_id
		].filter(Boolean).join(" ").toLocaleLowerCase();
		return n.every((e) => t.includes(e));
	}) : e;
}
function kr(e) {
	return e.startsWith("mobile_app_") ? "mdi:cellphone" : "mdi:message-text-outline";
}
function Ar(e) {
	return e.replace(/^(mobile_app_|notify\.)/, "").replaceAll("_", " ");
}
var jr = [
	{
		hours: 1,
		label: "pause_1h"
	},
	{
		hours: 4,
		label: "pause_4h"
	},
	{
		hours: null,
		label: "pause_open_menu"
	}
];
function Mr(e, t) {
	let n = new Map(t.map((e) => [e.id, e]));
	return (e.devices ?? []).flatMap(({ id: e, count: t }) => {
		let r = n.get(e);
		return r ? [{
			id: e,
			name: r.name,
			area: r.area,
			count: t
		}] : [];
	}).sort((e, t) => e.name.localeCompare(t.name) || (e.area ?? "").localeCompare(t.area ?? ""));
}
function Nr(e) {
	let t = e.filter((e) => e.tracked), n = t.reduce((e, t) => e + (t.count ?? 0), 0), r = t.filter((e) => (e.buy ?? 0) > 0).sort((e, t) => (t.buy ?? 0) - (e.buy ?? 0) || e.type.localeCompare(t.type)).map((e) => `${e.buy}× ${e.type}`).join(", ");
	return t.length ? {
		key: r ? "stock_buy" : "stock_ok",
		buy: r,
		spare: n
	} : {
		key: "stock_none",
		buy: "",
		spare: 0
	};
}
var Pr = [
	"name",
	"type",
	"model",
	"area",
	"status",
	"battery",
	"last"
];
function Fr(e, t) {
	let n = (e, t) => e.name.localeCompare(t.name), r = [...e];
	if (t === "status") return r.sort((e, t) => I[t.status] - I[e.status] || n(e, t));
	if (t === "type" || t === "model") {
		let e = t;
		return r.sort((t, r) => ot(e, it(t, e), it(r, e)) || n(t, r));
	}
	return t === "area" ? r.sort((e, t) => Number(!e.area) - Number(!t.area) || (e.area ?? "").localeCompare(t.area ?? "") || n(e, t)) : t === "battery" ? r.sort((e, t) => {
		let r = e.battery.level ?? 1e400, i = t.battery.level ?? 1e400;
		return r === i ? n(e, t) : r - i;
	}) : t === "last" ? r.sort((e, t) => {
		let r = e.last_activity ?? -1e400, i = t.last_activity ?? -1e400;
		return r === i ? n(e, t) : r - i;
	}) : r.sort(n);
}
function Ir(e) {
	let t = [
		"failed",
		"check",
		"watch",
		"ok",
		"learning",
		"important",
		"battery"
	];
	return e.some((e) => e.mains && !e.manual) && t.push("mains"), e.some((e) => e.ignored) && t.push("ignored"), t;
}
function Lr(e) {
	return e.filter((e) => e.label === null).sort((e, t) => e.name.localeCompare(t.name));
}
var Rr = /* @__PURE__ */ new Set([
	"silent",
	"silent_new",
	"unavailable",
	"startup_waiting"
]), zr = 1800;
function Br(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of B(e)) {
		if (n.cloud || I[n.status] < 1 || !Rr.has(n.reason_key ?? "")) continue;
		let e = n.unavailable_since ?? ln(n);
		if (e === null) continue;
		let r = n.integration === "mqtt" && n.zigbee ? "zigbee2mqtt" : n.integration, i = t.get(r) ?? [];
		i.push(e), t.set(r, i);
	}
	let n = null;
	for (let [e, r] of t) {
		r.sort((e, t) => e - t);
		let t = 0;
		for (let i = 0; i < r.length; i++) {
			for (; r[i] - r[t] > zr;) t++;
			let a = i - t + 1;
			a >= 3 && (n === null || a > n.count) && (n = {
				integration: e,
				count: a,
				since: r[t]
			});
		}
	}
	return n;
}
function Vr(e) {
	return {
		zha: "ZHA",
		mqtt: "MQTT",
		zigbee2mqtt: "Zigbee2MQTT",
		matter: "Matter",
		homekit_controller: "HomeKit",
		zwave_js: "Z-Wave",
		deconz: "deCONZ",
		esphome: "ESPHome"
	}[e] ?? e.charAt(0).toUpperCase() + e.slice(1).replaceAll("_", " ");
}
function Hr(e, t) {
	let n = [], r = t.why;
	return r && (n.push(N(e, r.entities === 1 ? "why_listens_one" : "why_listens", { count: r.entities })), t.exact && n.push(N(e, "why_exact")), r.via !== null && n.push(N(e, r.reachable ? "why_via_yes" : "why_via_no", { via: r.via }))), t.cloud && n.push(N(e, "why_cloud")), t.reason_key === "ok_reachable" ? n.push(N(e, "why_silence_reachable")) : t.mains && t.reason_key !== "ok_rhythm" ? n.push(N(e, "why_silence_mains")) : t.typical === null ? n.push(N(e, "why_learning")) : n.push(N(e, "why_silence_rhythm", { every: bt(e, t.typical) }).replace("..", ".")), t.seasonal && n.push(N(e, "why_seasonal")), n;
}
function Ur(e, t, n, r) {
	let i = Date.UTC(e, t - 1, n) / 1e3, a = i;
	for (let e = 0; e < 2; e++) {
		let e = Dt(a, r), t = Date.UTC(e.year, e.month - 1, e.day, e.hour, e.minute) / 1e3;
		a += i - t;
	}
	return a;
}
function Wr(e, t, n) {
	let r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(e);
	if (!r) return null;
	let i = (Ur(Number(r[1]), Number(r[2]), Number(r[3]), n) - t) / 3600;
	return !Number.isFinite(i) || i < .25 || i > 720 ? null : i;
}
function Gr(e, t) {
	return K(e + 2592e3, t);
}
function Kr(e, t) {
	let n = {};
	return t.critical !== void 0 && (n.critical = an(e, t.critical)), t.ignored !== void 0 && (n.ignored = t.ignored), n;
}
function qr(e) {
	let t = new Intl.DateTimeFormat(e, {
		weekday: "long",
		timeZone: "UTC"
	});
	return Array.from({ length: 7 }, (e, n) => ({
		value: String(n),
		label: t.format(new Date(Date.UTC(2024, 0, 1 + n)))
	}));
}
// src/list-prefs.ts
var Jr = "pulse.deviceList", Yr = {
	group: "area",
	sort: "name"
};
function Xr(e) {
	try {
		let t = JSON.parse(e?.getItem("pulse.deviceList") ?? "null"), n = Reflect.get(Object(t), "group"), r = Reflect.get(Object(t), "sort");
		return {
			group: Ht.find((e) => e === n) ?? Yr.group,
			sort: Pr.find((e) => e === r) ?? Yr.sort
		};
	} catch {
		return Yr;
	}
}
function Zr(e, t) {
	try {
		e?.setItem(Jr, JSON.stringify(t));
	} catch {}
}
// src/styles.ts
var q = o`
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
`, J = o`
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
`, Y = o`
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
`, Qr = o`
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
`, $r = [
	{
		icon: "mdi:chart-timeline-variant",
		title: "welcome_rhythm_title",
		text: "welcome_rhythm_text"
	},
	{
		icon: "mdi:ear-hearing",
		title: "welcome_listen_title",
		text: "welcome_listen_text"
	},
	{
		icon: "mdi:bell-badge-outline",
		title: "welcome_notify_title",
		text: "welcome_notify_text"
	}
], ei = [{
	icon: "mdi:calendar-clock",
	title: "news_times_title",
	text: "news_times_text"
}], ti = "https://github.com/SH1FT-W/pulse/blob/main/CHANGELOG.md";
j("pulse-welcome", class extends k {
	static {
		this.properties = {
			language: { type: String },
			mode: { attribute: !1 },
			version: { type: String },
			zigbee: { type: String }
		};
	}
	constructor() {
		super(), this.language = "en", this.mode = null, this.version = "", this.zigbee = "none";
	}
	close() {
		this.mode && (this.mode = null, this.dispatchEvent(new CustomEvent("closed")));
	}
	renderZigbee() {
		let e = this.language, t = this.zigbee === "on", n = () => {
			t || this.dispatchEvent(new CustomEvent("enable-z2m"));
		};
		return C`<div
      class=${t ? "zig" : "zig tappable"}
      role=${t ? E : "switch"}
      aria-checked=${t ? E : "false"}
      tabindex=${t ? E : "0"}
      @click=${n}
      @keydown=${(e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), n());
		}}
    >
      <span><b>${N(e, "welcome_zigbee_title")}</b><small>${N(e, "welcome_zigbee_text")}</small></span>
      ${t ? C`<span class="on"><ha-icon icon="mdi:check-circle"></ha-icon>${N(e, "zigbee_active")}</span>` : C`<ha-switch tabindex="-1" aria-hidden="true"></ha-switch>`}
    </div>`;
	}
	renderEcg() {
		return C`<svg class="ecg" viewBox="0 0 390 160" aria-hidden="true">
      <defs>
        <linearGradient id="pulse-wl" x1="0" x2="1">
          <stop offset="0" stop-color="#b9b0ff"></stop>
          <stop offset="1" stop-color="#6d5dfc"></stop>
        </linearGradient>
      </defs>
      <path class="line" d="M0 80 H70 L82 40 L96 120 L108 60 L116 80 H150"></path>
      ${[
			24,
			38,
			18,
			44,
			30,
			40,
			22,
			46,
			34,
			26,
			42,
			20,
			36,
			44,
			28,
			40,
			24,
			34,
			46,
			30,
			22,
			38,
			42,
			26
		].map((e, t) => w`<rect x=${166 + t * 9.4} y=${80 - e / 2} width="4.6" height=${e} rx="2.3" fill="url(#pulse-wl)" opacity=${(1 - t / 34).toFixed(2)}></rect>`)}
      <circle class="end" cx="150" cy="80" r="6"></circle>
    </svg>`;
	}
	render() {
		if (!this.mode) return E;
		let e = this.language, t = this.mode === "welcome", n = t ? $r : ei;
		return C`<ha-dialog open @closed=${() => this.close()}>
      <div class="sheet">
        <div class="glow" aria-hidden="true"></div>
        ${this.renderEcg()}
        ${t ? C`<h2>${N(e, "welcome_head1")}<br /><span class="grad">${N(e, "welcome_head2")}</span></h2>
                <p class="lead">${N(e, "welcome_lead")}</p>` : C`<h2 class="news">${N(e, "whats_new_title", { version: this.version })}</h2>`}
        <ol>
          ${n.map((t, n) => C`<li>
              <em class="mono">${String(n + 1).padStart(2, "0")}</em>
              <span><b>${N(e, t.title)}.</b> ${N(e, t.text)}</span>
            </li>`)}
        </ol>
      </div>
      <!-- Fixed footer: switch and "Weiter" (continue) always stay visible, the text above scrolls -->
      <div slot="footer" class="foot">
        ${t && this.zigbee !== "none" ? this.renderZigbee() : E}
        <button class="go" type="button" @click=${() => this.close()}>${N(e, "continue")}</button>
        ${t ? E : C`<a class="all" href=${ti} target="_blank" rel="noreferrer">${N(e, "whats_new_all")}</a>`}
      </div>
    </ha-dialog>`;
	}
	static {
		this.styles = [
			q,
			Y,
			o`
      ha-dialog {
        /* Stage like the page: black in dark mode so the ECG glows */
        --ha-dialog-surface-background: var(--primary-background-color);
        --mdc-theme-surface: var(--primary-background-color);
        --mdc-dialog-max-width: 480px;
        --mdc-dialog-min-width: min(480px, 100vw);
      }
      .sheet {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 0;
        max-width: 440px;
        margin: 0 auto;
        padding: 4px 4px 4px;
        color: var(--pu-ink);
      }
      /* The glow fades out softly towards all edges, no hard edge at the dialog border */
      .glow {
        position: absolute;
        inset: 0 0 auto;
        height: 240px;
        background: radial-gradient(
          closest-side,
          color-mix(in srgb, var(--pu-accent) 30%, transparent),
          color-mix(in srgb, var(--pu-accent) 8%, transparent) 60%,
          transparent
        );
        pointer-events: none;
      }
      .ecg {
        position: relative;
        display: block;
        width: calc(100% + 48px);
        height: auto;
        margin: 0 -24px 6px;
        overflow: visible;
      }
      .ecg .line {
        fill: none;
        stroke: url(#pulse-wl);
        stroke-width: 5;
        stroke-linecap: round;
        stroke-linejoin: round;
        filter: drop-shadow(0 0 10px color-mix(in srgb, var(--pu-accent) 70%, transparent));
      }
      .ecg .end {
        fill: var(--card-background-color, #000);
        stroke: #b9b0ff;
        stroke-width: 3;
      }
      h2 {
        position: relative;
        margin: 0;
        font-family: var(--pu-display);
        font-size: 46px;
        font-weight: 800;
        letter-spacing: -0.025em;
        line-height: 1;
      }
      h2.news {
        font-size: 34px;
        text-wrap: balance;
      }
      .lead {
        margin: 14px 0 0;
        font-size: 17px;
        line-height: 1.42;
        letter-spacing: -0.01em;
        color: var(--pu-muted);
      }
      ol {
        list-style: none;
        margin: 22px 0 0;
        padding: 0;
        display: grid;
        gap: 14px;
      }
      li {
        display: grid;
        grid-template-columns: 32px 1fr;
        gap: 6px;
        font-size: 15px;
        line-height: 1.38;
        color: var(--pu-muted);
      }
      li em {
        font-style: normal;
        font-size: 13px;
        padding-top: 2px;
        color: var(--pu-accent);
      }
      li b {
        font-weight: 600;
        color: var(--pu-ink);
      }
      .foot {
        display: flex;
        flex-direction: column;
        gap: 14px;
        width: 100%;
        max-width: 464px;
        margin: 0 auto;
        padding: 0 12px calc(12px + env(safe-area-inset-bottom));
        box-sizing: border-box;
      }
      .zig {
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: 48px;
        padding-top: 14px;
        border-top: 1px solid var(--pu-line);
      }
      .zig > span:first-child {
        flex: 1;
        display: grid;
        min-width: 0;
      }
      .zig b {
        font-size: 15px;
      }
      .zig small {
        font-size: 13px;
        color: var(--pu-muted);
      }
      .zig.tappable {
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .zig.tappable ha-switch {
        pointer-events: none;
      }
      .zig:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }
      .on {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        font-weight: 600;
        color: var(--pu-ok-text);
        --mdc-icon-size: 18px;
      }
      .go {
        width: 100%;
        min-height: 52px;
        border: 0;
        border-radius: 26px;
        /* Solid like all primary buttons: white on the surface accent ≥ 4.5:1 */
        background: var(--pu-accent-fill);
        box-shadow: 0 10px 40px -8px color-mix(in srgb, var(--pu-accent-fill) 60%, transparent);
        color: #fff;
        font: inherit;
        font-size: var(--pu-fs-17);
        font-weight: 600;
        cursor: pointer;
      }
      .go:focus-visible {
        outline: 3px solid var(--pu-accent);
        outline-offset: 3px;
      }
      .all {
        align-self: center;
        color: var(--pu-accent);
        font-size: 15px;
        text-decoration: none;
      }
      .sheet {
        padding-bottom: 12px;
      }
      /* Phone: HA's dialog footer has no padding there, flush with the text above */
      @media (max-width: 600px) {
        .foot {
          max-width: none;
          padding-inline: 28px;
        }
      }
    `
		];
	}
});
// src/welcome.ts
var ni = "pulse.seenVersion", ri = "", ii = "pulse.welcome";
function ai(e, t, n = !0) {
	let r = e.getItem(ni);
	return r === t ? null : r === ri ? "welcome" : r !== null || e.getItem(ii) !== null ? n ? "whatsNew" : (oi(e, t), null) : (e.setItem(ni, ri), "welcome");
}
function oi(e, t) {
	e.setItem(ni, t);
}
// src/pulse-sheet.ts
var si = "(pointer: coarse), (max-width: 600px)", ci = 6, li = 0, ui = "";
function di(e) {
	let t = document.documentElement;
	e ? (li === 0 && (ui = t.style.overflow, t.style.overflow = "hidden"), li += 1) : li > 0 && (--li, li === 0 && (t.style.overflow = ui));
}
j("pulse-sheet", class extends k {
	static {
		this.properties = {
			open: {
				type: Boolean,
				reflect: !0
			},
			heading: { type: String },
			language: { type: String },
			noClose: {
				type: Boolean,
				attribute: "no-close"
			},
			hasFooter: { state: !0 }
		};
	}
	setLocked(e) {
		e !== this.locked && (this.locked = e, di(e));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.setLocked(!1);
	}
	constructor() {
		super(), this.drag = null, this.locked = !1, this.open = !1, this.heading = "", this.language = "en", this.noClose = !1, this.hasFooter = !1;
	}
	get dialog() {
		return this.renderRoot.querySelector("dialog");
	}
	get body() {
		return this.renderRoot.querySelector(".body");
	}
	updated(e) {
		if (!e.has("open")) return;
		let t = this.dialog;
		if (t) {
			if (this.open && !t.open) {
				t.style.transform = "", this.removeAttribute("scrolled"), t.showModal(), t.focus({ focusVisible: !1 }), this.setLocked(!0);
				let e = this.body;
				e && (e.scrollTop = 0);
			}
			!this.open && t.open && t.close();
		}
	}
	onClose() {
		this.setLocked(!1);
		let e = this.dialog;
		e && (e.style.transition = "", e.style.transform = ""), this.open &&= !1, this.dispatchEvent(new CustomEvent("closed"));
	}
	onClick(e) {
		e.target === this.dialog && !this.noClose && this.dialog?.close();
	}
	onWheel(e) {
		let t = this.body;
		t !== null && e.composedPath().includes(t) || e.preventDefault();
	}
	sheetMode() {
		return window.matchMedia(si).matches;
	}
	onPointerDown(e) {
		this.sheetMode() && e.button === 0 && (this.drag = {
			id: e.pointerId,
			startY: e.clientY,
			startT: e.timeStamp,
			dy: 0,
			active: !1
		});
	}
	onPointerMove(e) {
		let t = this.drag, n = this.dialog;
		if (!t || t.id !== e.pointerId || !n) return;
		let r = e.clientY - t.startY;
		if (!t.active) {
			if (Math.abs(r) < ci) return;
			t.active = !0;
			let i = e.currentTarget;
			i instanceof HTMLElement && i.setPointerCapture(e.pointerId), n.style.transition = "none";
		}
		t.dy = r > 0 ? r : r / 6, n.style.transform = `translateY(${t.dy}px)`;
	}
	onPointerUp(e) {
		let t = this.drag, n = this.dialog;
		if (this.drag = null, !t || t.id !== e.pointerId || !n || !t.active) return;
		let r = t.dy / Math.max(1, e.timeStamp - t.startT);
		n.style.transition = "transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1)", qt(t.dy, r) ? (n.style.transform = "translateY(100%)", window.setTimeout(() => n.close(), 220)) : n.style.transform = "";
	}
	render() {
		return C`<dialog
      tabindex="-1"
      autofocus
      aria-label=${this.heading || E}
      @close=${() => this.onClose()}
      @click=${(e) => this.onClick(e)}
      @wheel=${(e) => this.onWheel(e)}
    >
      <div class="panel">
        <div
          class="drag"
          @pointerdown=${(e) => this.onPointerDown(e)}
          @pointermove=${(e) => this.onPointerMove(e)}
          @pointerup=${(e) => this.onPointerUp(e)}
          @pointercancel=${(e) => this.onPointerUp(e)}
        >
          <div class="grab" aria-hidden="true"></div>
          <header>
            <h2>${this.heading}</h2>
            ${this.noClose ? E : C`<ha-icon-button .label=${N(this.language, "close")} @click=${() => this.dialog?.close()}>
                  <ha-icon icon="mdi:close"></ha-icon>
                </ha-icon-button>`}
          </header>
        </div>
        <div
          class="body"
          @scroll=${(e) => {
			let t = e.currentTarget;
			t instanceof HTMLElement && this.toggleAttribute("scrolled", t.scrollTop > 0);
		}}
        >
          <slot></slot>
        </div>
        <footer class=${this.hasFooter ? "" : "empty"}>
          <slot
            name="footer"
            @slotchange=${(e) => {
			let t = e.target;
			this.hasFooter = t instanceof HTMLSlotElement && t.assignedElements().length > 0;
		}}
          ></slot>
        </footer>
      </div>
    </dialog>`;
	}
	static {
		this.styles = [q, o`
      dialog {
        /* Surfaces: light = page background with white lists, dark = raised surface (set by the panel) */
        --pu-card: var(--pulse-sheet-card, var(--card-background-color, #fff));
        width: min(100% - 2 * 16px, 520px);
        max-height: min(100dvh - 2 * 32px, 960px);
        padding: 0;
        border: 0;
        border-radius: 18px;
        background: var(--pulse-sheet-bg, var(--primary-background-color, #fafafa));
        color: var(--primary-text-color);
        box-shadow:
          0 0 0 1px var(--pulse-sheet-edge, transparent),
          0 12px 32px rgba(0, 0, 0, 0.3);
        overflow: hidden;
        overscroll-behavior: contain;
      }
      /* Only visible when open, otherwise display:flex would override hiding the <dialog> */
      dialog[open] {
        display: flex;
        flex-direction: column;
        animation: fade-in 250ms cubic-bezier(0.2, 0.8, 0.2, 1);
      }
      /* No outline on the dialog itself, focus sits on its buttons */
      dialog:focus {
        outline: none;
      }
      dialog::backdrop {
        /* ::backdrop does not inherit variables in every browser, hence no token */
        background: color-mix(in srgb, black 40%, transparent);
      }
      /* Fixed header, only the content scrolls (min-height: 0 lets the flex area shrink) */
      .panel {
        flex: 1;
        min-height: 0;
        display: flex;
        flex-direction: column;
      }
      .drag {
        flex: none;
        position: relative;
        z-index: 1;
        padding-bottom: 8px;
        border-bottom: 1px solid transparent;
        transition: border-color 0.15s, box-shadow 0.15s;
      }
      :host([scrolled]) .drag {
        border-bottom-color: var(--pu-line);
        box-shadow: 0 6px 12px -10px rgba(0, 0, 0, 0.35);
      }
      .grab {
        display: none;
        width: 36px;
        height: 5px;
        margin: 8px auto 0;
        border-radius: 999px;
        background: var(--pulse-grab, color-mix(in srgb, var(--primary-text-color) 22%, transparent));
      }
      header {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 48px;
        padding: 8px 8px 0 20px;
      }
      h2 {
        flex: 1;
        min-width: 0;
        margin: 0;
        font-size: 20px;
        font-weight: 600;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      header ha-icon-button {
        color: var(--pu-muted);
      }
      ::slotted(*:focus:not(:focus-visible)) {
        outline: none;
      }
      .body:focus {
        outline: none;
      }
      .body {
        flex: 1;
        min-height: 0;
        overflow-y: auto;
        overscroll-behavior: contain;
        -webkit-overflow-scrolling: touch;
        padding: 12px 20px 24px;
      }
      footer {
        flex: none;
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        padding: 0 20px 20px;
      }
      footer.empty {
        display: none;
      }
      /* Phone: at the bottom edge, full width, slides in from below, handle + header to swipe away */
      @media (pointer: coarse), (max-width: 600px) {
        dialog {
          width: 100%;
          max-width: none;
          max-height: 92dvh;
          margin: auto 0 0;
          border-radius: 28px 28px 0 0;
        }
        dialog[open] {
          animation: slide-up 450ms cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .drag {
          touch-action: none;
          cursor: grab;
        }
        .grab {
          display: block;
        }
        .body,
        footer {
          padding-inline: 16px;
        }
        .body {
          padding-bottom: calc(24px + env(safe-area-inset-bottom));
        }
        footer {
          padding-bottom: calc(16px + env(safe-area-inset-bottom));
        }
        header {
          padding-inline-start: 16px;
        }
      }
      @keyframes slide-up {
        from {
          transform: translateY(100%);
        }
      }
      @keyframes fade-in {
        from {
          opacity: 0;
          transform: scale(0.97);
        }
      }
    `];
	}
}), j("pulse-add-sheet", class extends k {
	static {
		this.properties = {
			open: { type: Boolean },
			language: { type: String },
			candidates: { attribute: !1 },
			query: { state: !0 }
		};
	}
	constructor() {
		super(), this.open = !1, this.language = "en", this.candidates = null, this.query = "";
	}
	willUpdate(e) {
		e.has("open") && this.open && (this.query = "");
	}
	add(e) {
		this.dispatchEvent(new CustomEvent("add", { detail: { id: e } }));
	}
	renderList() {
		let e = this.language;
		if (this.candidates === null) return C`<p class="empty muted">${N(e, "manual_loading")}</p>`;
		if (!this.candidates.length) return C`<p class="empty muted">${N(e, "manual_none")}</p>`;
		let t = br(this.candidates, this.query);
		return t.length ? C`<div class="list">
      ${t.map((e) => C`<button class="row has-icon" type="button" @click=${() => this.add(e.id)}>
          <ha-icon class="ico" icon=${e.icon}></ha-icon>
          <span class="label">${e.name}<small>${xr(e)}</small></span>
          <ha-icon class="plus" icon="mdi:plus-circle-outline"></ha-icon>
        </button>`)}
    </div>` : C`<p class="empty muted">${N(e, "manual_no_match")}</p>`;
	}
	render() {
		let e = this.language;
		return C`<pulse-sheet
      .open=${this.open}
      .heading=${N(e, "manual_add")}
      .language=${e}
      @closed=${() => this.dispatchEvent(new CustomEvent("closed"))}
    >
      ${this.candidates?.length ? C`<input
              class="search"
              type="search"
              enterkeyhint="search"
              autocomplete="off"
              spellcheck="false"
              .placeholder=${N(e, "manual_search")}
              aria-label=${N(e, "manual_search")}
              .value=${this.query}
              @input=${(e) => {
			e.target instanceof HTMLInputElement && (this.query = e.target.value);
		}}
            />` : E}
      ${this.renderList()}
    </pulse-sheet>`;
	}
	static {
		this.styles = [
			q,
			J,
			o`
      .search {
        display: block;
        width: 100%;
        min-height: var(--pu-hit);
        margin-bottom: 12px;
        padding: 0 14px;
        box-sizing: border-box;
        border: 1px solid transparent;
        border-radius: 12px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
      }
      .search:focus {
        outline: none;
        border-color: var(--pu-accent);
        /* A 2 px ring like the other focus rings, not only a thin border in another colour */
        box-shadow: 0 0 0 1px var(--pu-accent);
      }
      .plus {
        flex: none;
        color: var(--pu-accent);
        --mdc-icon-size: 22px;
      }
      .empty {
        margin: 8px 2px;
        font-size: var(--pu-fs-15);
      }
    `
		];
	}
});
// src/pulse-picker.ts
var fi = 12, pi = 20;
j("pulse-picker", class extends k {
	static {
		this.properties = {
			options: { attribute: !1 },
			value: { type: String },
			label: { type: String },
			language: { type: String },
			searchable: { type: Boolean },
			sheetOpen: { state: !0 },
			query: { state: !0 }
		};
	}
	constructor() {
		super(), this.options = [], this.value = "", this.label = "", this.language = "en", this.searchable = !1, this.sheetOpen = !1, this.query = "";
	}
	pick(e) {
		this.sheetOpen = !1, e !== null && e !== this.value && this.dispatchEvent(new CustomEvent("change", { detail: { value: e } }));
	}
	async openSheet() {
		this.query = "", this.sheetOpen = !0, await this.updateComplete;
		let e = this.renderRoot.querySelector(".choice[aria-checked=\"true\"]");
		e instanceof HTMLElement && (e.scrollIntoView({ block: "center" }), e.focus({ preventScroll: !0 }));
		let t = this.renderRoot.querySelector(".search");
		t instanceof HTMLElement && window.matchMedia("(pointer: fine)").matches && t.focus({ preventScroll: !0 });
	}
	trigger(e) {
		let t = this.options.find((e) => e.value === this.value)?.label ?? this.value;
		return C`<button
      slot=${e ? "trigger" : E}
      class="trigger"
      type="button"
      aria-label=${t ? `${this.label}: ${t}` : this.label}
      aria-haspopup=${e ? "menu" : "dialog"}
      @click=${e ? E : () => void this.openSheet()}
    >
      <span>${t}</span>
      <ha-icon icon="mdi:unfold-more-horizontal"></ha-icon>
    </button>`;
	}
	onKey(e) {
		let t = {
			ArrowDown: 1,
			ArrowUp: -1
		}[e.key];
		if (!t) return;
		let n = [...this.renderRoot.querySelectorAll(".choice")], r = e.target instanceof HTMLElement ? n.indexOf(e.target) : -1, i = r < 0 ? t > 0 ? n[0] : void 0 : n[r + t];
		i && (e.preventDefault(), i.focus());
	}
	found() {
		let e = this.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
		return e.length ? this.options.filter((t) => e.every((e) => t.label.toLowerCase().includes(e))) : this.options;
	}
	renderSheet() {
		let e = this.found();
		return C`${this.trigger(!1)}
      <pulse-sheet
        .open=${this.sheetOpen}
        .heading=${this.label}
        .language=${this.language}
        @closed=${() => {
			this.sheetOpen = !1;
		}}
      >
        ${this.searchable && this.options.length > pi ? C`<div class="find"><input
                class="search"
                type="search"
                enterkeyhint="search"
                autocomplete="off"
                spellcheck="false"
                .placeholder=${N(this.language, "picker_search")}
                aria-label=${`${this.label}: ${N(this.language, "picker_search")}`}
                .value=${this.query}
                @keydown=${(e) => this.onKey(e)}
                @input=${(e) => {
			this.query = Be(e);
		}}
              /></div>` : E}
        ${e.length ? E : C`<p class="empty muted" role="status">${N(this.language, "picker_none", { query: this.query })}</p>`}
        <div class="list" role="radiogroup" aria-label=${this.label} ?hidden=${!e.length} @keydown=${(e) => this.onKey(e)}>
          ${e.map((e) => C`<button
              class="row choice"
              type="button"
              role="radio"
              aria-checked=${e.value === this.value ? "true" : "false"}
              @click=${() => this.pick(e.value)}
            >
              <span class="label">${e.label}</span>
              ${e.count === void 0 ? E : C`<span class="count">${e.count}</span>`}
              ${e.value === this.value ? C`<ha-icon class="check" icon="mdi:check"></ha-icon>` : E}
            </button>`)}
        </div>
      </pulse-sheet>`;
	}
	render() {
		return this.options.length > fi ? this.renderSheet() : C`<ha-dropdown placement="bottom-end" @wa-select=${(e) => this.pick(M(e))}>
      ${this.trigger(!0)}
      ${this.options.map((e) => C`<ha-dropdown-item .value=${e.value}>
          <ha-icon
            slot="icon"
            class=${e.value === this.value ? "check" : "check hidden"}
            icon="mdi:check"
          ></ha-icon>
          ${e.count === void 0 ? e.label : `${e.label} (${e.count})`}
        </ha-dropdown-item>`)}
    </ha-dropdown>`;
	}
	static {
		this.styles = [
			q,
			J,
			o`
      :host {
        display: inline-block;
        flex: none;
        max-width: 62%;
        /* On the host, not on the button: inside, its 6 px would cut off the end of every value */
        margin-inline-end: -6px;
      }
      .trigger {
        display: inline-flex;
        width: max-content;
        align-items: center;
        gap: 2px;
        max-width: 100%;
        min-height: var(--pu-hit);
        min-width: var(--pu-hit);
        justify-content: flex-end;
        padding: 0 4px 0 10px;
        border: 0;
        border-radius: 8px;
        background: none;
        color: var(--pu-muted);
        font: inherit;
        font-size: 15px;
        font-variant-numeric: tabular-nums;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      @media (hover: hover) {
        .trigger:hover {
          background: var(--pu-fill);
        }
      }
      .trigger:focus-visible {
        outline: 2px solid var(--pu-accent);
      }
      .trigger span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .trigger ha-icon {
        flex: none;
        --mdc-icon-size: 18px;
      }
      .check {
        color: var(--pu-accent);
        --mdc-icon-size: 20px;
      }
      .check.hidden {
        visibility: hidden;
      }
      .choice {
        font-variant-numeric: tabular-nums;
      }
      .count {
        flex: none;
        color: var(--pu-muted);
      }
      /* Stays in view while the list scrolls */
      .find {
        position: sticky;
        top: -12px;
        z-index: 1;
        margin: -12px 0 0;
        padding: 12px 0;
        background: var(--pulse-sheet-bg, var(--primary-background-color, #fafafa));
      }
      .search {
        display: block;
        width: 100%;
        min-height: max(40px, var(--pu-hit));
        padding: 0 14px;
        box-sizing: border-box;
        border: 1px solid transparent;
        border-radius: 12px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
      }
      .search:focus {
        outline: none;
        border-color: var(--pu-accent);
        box-shadow: 0 0 0 1px var(--pu-accent);
      }
      .empty {
        margin: 8px 2px;
      }
      .choice[aria-checked='true'] {
        color: var(--pu-accent);
        font-weight: 600;
      }
    `
		];
	}
});
// src/pulse-batch-sheet.ts
var mi = {
	nimh: "chem_nimh",
	alkaline: "chem_alkaline",
	lithium: "chem_lithium",
	builtin: "chem_builtin",
	none: "chem_none"
}, X = "\0keep";
j("pulse-batch-sheet", class extends k {
	static {
		this.properties = {
			open: { type: Boolean },
			mode: { type: String },
			devices: { attribute: !1 },
			preselect: { attribute: !1 },
			language: { type: String },
			timeZone: { attribute: !1 },
			now: { type: Number },
			batteryTypes: { attribute: !1 },
			chemistries: { attribute: !1 },
			selected: { state: !0 },
			query: { state: !0 },
			day: { state: !0 },
			type: { state: !0 },
			count: { state: !0 },
			chemistry: { state: !0 },
			confirming: { state: !0 },
			important: { state: !0 },
			watch: { state: !0 }
		};
	}
	constructor() {
		super(), this.open = !1, this.mode = "replaced", this.devices = [], this.preselect = [], this.language = "en", this.timeZone = void 0, this.now = 0, this.batteryTypes = [], this.chemistries = [], this.selected = /* @__PURE__ */ new Set(), this.query = "", this.day = "", this.type = X, this.count = X, this.chemistry = X, this.confirming = !1, this.important = X, this.watch = X;
	}
	willUpdate(e) {
		e.has("open") && this.open && (this.selected = new Set(this.preselect), this.query = "", this.day = K(this.now, this.timeZone), this.type = X, this.count = X, this.chemistry = X, this.important = X, this.watch = X, this.confirming = !1);
	}
	get today() {
		return K(this.now, this.timeZone);
	}
	toggle(e) {
		let t = new Set(this.selected);
		t.has(e) ? t.delete(e) : t.add(e), this.selected = t;
	}
	addAll(e) {
		this.selected = /* @__PURE__ */ new Set([...this.selected, ...e]);
	}
	flags() {
		let e = {};
		return this.important !== X && (e.critical = this.important === "yes"), this.watch !== X && (e.ignored = this.watch === "ignore"), e;
	}
	list() {
		return this.mode === "flags" ? Lr(this.devices) : Cr(this.devices);
	}
	changes() {
		let e = {};
		return this.type !== X && (e.battery_type = this.type || null), this.count !== X && (e.battery_count = this.count ? Number(this.count) : null), this.chemistry !== X && (e.chemistry = this.chemistry || null), e;
	}
	ready() {
		return this.selected.size ? this.mode === "replaced" ? Er(this.day, this.today) !== null : this.mode === "flags" ? Object.keys(this.flags()).length > 0 : Object.keys(this.changes()).length > 0 : !1;
	}
	apply() {
		let e = this.list().filter((e) => this.selected.has(e.id)).map((e) => e.id);
		if (e.length) {
			if (this.mode === "replaced") {
				let t = Er(this.day, this.today);
				if (t === null) return;
				this.dispatchEvent(new CustomEvent("replaced-many", { detail: {
					ids: e,
					at: t
				} }));
			} else this.mode === "flags" ? this.dispatchEvent(new CustomEvent("flags-many", { detail: {
				ids: e,
				changes: this.flags()
			} })) : this.dispatchEvent(new CustomEvent("battery-many", { detail: {
				ids: e,
				changes: this.changes()
			} }));
		}
	}
	picker(e, t, n, r) {
		return C`<div class="row">
      <span class="label">${e}</span>
      <pulse-picker
        .language=${this.language}
        .label=${e}
        .value=${t}
        .options=${n}
        @change=${(e) => r(e.detail.value)}
      ></pulse-picker>
    </div>`;
	}
	renderWhat() {
		let e = this.language;
		if (this.mode === "replaced") return C`<section class="section">
        <div class="list">
          <label class="row">
            <span class="label">${N(e, "batch_day")}</span>
            <input
              class="date"
              type="date"
              .value=${this.day}
              max=${this.today}
              @input=${(e) => {
			e.target instanceof HTMLInputElement && (this.day = e.target.value);
		}}
            />
          </label>
        </div>
        <p class="section-foot">${N(e, "batch_day_hint")}</p>
      </section>`;
		let t = {
			value: X,
			label: N(e, "batch_keep")
		};
		if (this.mode === "flags") return C`<section class="section">
        <div class="list">
          ${this.picker(N(e, "batch_important"), this.important, [
			t,
			{
				value: "yes",
				label: N(e, "mark_important")
			},
			{
				value: "no",
				label: N(e, "unmark_important")
			}
		], (e) => {
			this.important = e;
		})}
          ${this.picker(N(e, "batch_watch"), this.watch, [
			t,
			{
				value: "watch",
				label: N(e, "resume")
			},
			{
				value: "ignore",
				label: N(e, "ignore_action")
			}
		], (e) => {
			this.watch = e;
		})}
        </div>
        <p class="section-foot">${N(e, "batch_flags_hint")}</p>
      </section>`;
		let n = [
			t,
			{
				value: "",
				label: N(e, "type_unknown")
			},
			...this.batteryTypes.map((e) => ({
				value: e,
				label: e
			}))
		], r = [
			t,
			{
				value: "",
				label: N(e, "type_unknown")
			},
			...Array.from({ length: 12 }, (e, t) => ({
				value: String(t + 1),
				label: String(t + 1)
			}))
		], i = [
			t,
			{
				value: "",
				label: N(e, "chem_unknown")
			},
			...this.chemistries.map((t) => ({
				value: t,
				label: N(e, mi[t] ?? "chem_unknown")
			}))
		];
		return C`<section class="section">
      <div class="list">
        ${this.picker(N(e, "battery_type"), this.type, n, (e) => {
			this.type = e;
		})}
        ${this.picker(N(e, "battery_count"), this.count, r, (e) => {
			this.count = e;
		})}
        ${this.picker(N(e, "chemistry"), this.chemistry, i, (e) => {
			this.chemistry = e;
		})}
      </div>
      <p class="section-foot">${N(e, "batch_settings_hint")}</p>
    </section>`;
	}
	renderPick(e) {
		let t = this.language, n = ft(e, this.query), r = Tr(e, this.selected);
		return C`<section class="section">
      <h4 class="section-title">${N(t, "batch_devices", { count: this.selected.size })}</h4>
      <input
        class="search"
        type="search"
        autocomplete="off"
        spellcheck="false"
        .placeholder=${N(t, "batch_search")}
        aria-label=${N(t, "batch_search")}
        .value=${this.query}
        @input=${(e) => {
			e.target instanceof HTMLInputElement && (this.query = e.target.value);
		}}
      />
      ${r.length ? C`<div class="offers">
              ${r.map((e) => C`<button class="chip" type="button" @click=${() => this.addAll(e.ids)}>
                  <ha-icon icon="mdi:checkbox-multiple-marked-outline"></ha-icon>
                  ${N(t, "batch_all_model", {
			model: e.label,
			count: e.missing
		})}
                </button>`)}
            </div>` : E}
      ${n.length ? C`<div class="list">
              ${n.map((e) => C`<label class="row tappable has-icon">
                  <input class="pick" type="checkbox" .checked=${this.selected.has(e.id)} @change=${() => this.toggle(e.id)} />
                  <span class="label">${e.name}<small>${[e.model, e.area].filter(Boolean).join(" · ")}</small></span>
                </label>`)}
            </div>` : C`<p class="empty muted">${e.length ? N(t, "no_results", { query: this.query }) : N(t, "batch_none")}</p>`}
    </section>`;
	}
	renderConfirm(e) {
		let t = this.language, n = e.filter((e) => this.selected.has(e.id)), r;
		if (this.mode === "replaced") {
			let e = Er(this.day, this.today);
			r = e === void 0 ? N(t, "batch_confirm_today") : N(t, "batch_confirm_day", { day: It(t, e ?? this.now, this.timeZone) });
		} else if (this.mode === "flags") {
			let e = this.flags(), n = [];
			"critical" in e && n.push(N(t, e.critical ? "mark_important" : "unmark_important")), "ignored" in e && n.push(N(t, e.ignored ? "ignore_action" : "resume")), r = n.join(" · ");
		} else {
			let e = this.changes(), n = [];
			"battery_type" in e && n.push(`${N(t, "battery_type")}: ${e.battery_type ?? N(t, "type_unknown")}`), "battery_count" in e && n.push(`${N(t, "battery_count")}: ${e.battery_count ?? N(t, "type_unknown")}`), "chemistry" in e && n.push(`${N(t, "chemistry")}: ${e.chemistry ? N(t, mi[String(e.chemistry)] ?? "chem_unknown") : N(t, "chem_unknown")}`), r = n.join(" · ");
		}
		return C`<p class="confirm">${r}</p>
      <div class="list">
        ${n.map((e) => C`<div class="row"><span class="label">${e.name}<small>${[e.model, e.area].filter(Boolean).join(" · ")}</small></span></div>`)}
      </div>`;
	}
	render() {
		let e = this.language, t = this.list(), n = N(e, this.mode === "replaced" ? "batch_title_replaced" : this.mode === "flags" ? "batch_title_flags" : "batch_title_battery"), r = this.selected.size;
		return C`<pulse-sheet
      .open=${this.open}
      .heading=${n}
      .language=${e}
      @closed=${() => this.dispatchEvent(new CustomEvent("closed"))}
    >
      <div class="body">
        ${this.confirming ? this.renderConfirm(t) : C`${this.renderWhat()}${this.renderPick(t)}`}
      </div>
      ${this.confirming ? C`<button slot="footer" class="pbtn" type="button" @click=${() => {
			this.confirming = !1;
		}}>${N(e, "batch_back")}</button>
              <button slot="footer" class="pbtn primary" type="button" @click=${() => this.apply()}>
                ${N(e, this.mode === "replaced" ? "batch_go_replaced" : this.mode === "flags" ? "batch_go_flags" : "batch_go_battery", { count: r })}
              </button>` : C`<button slot="footer" class="pbtn primary" type="button" ?disabled=${!this.ready()} @click=${() => {
			this.confirming = !0;
		}}>${N(e, "batch_next", { count: r })}</button>`}
    </pulse-sheet>`;
	}
	static {
		this.styles = [
			q,
			J,
			o`
      .body {
        display: grid;
        gap: 20px;
      }
      .search {
        display: block;
        width: 100%;
        min-height: var(--pu-hit);
        margin-bottom: 10px;
        padding: 0 14px;
        box-sizing: border-box;
        border: 1px solid transparent;
        border-radius: 12px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
      }
      .search:focus {
        outline: none;
        border-color: var(--pu-accent);
        /* A 2 px ring like the other focus rings, not only a thin border in another colour */
        box-shadow: 0 0 0 1px var(--pu-accent);
      }
      .date {
        min-height: 36px;
        padding: 0 8px;
        border: 0;
        border-radius: 8px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        color-scheme: light dark;
      }
      .pick {
        flex: none;
        width: 20px;
        height: 20px;
        margin: 0 12px 0 0;
        accent-color: var(--pu-accent);
      }
      .offers {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 10px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 36px;
        padding: 0 14px;
        border: 0;
        border-radius: 99px;
        background: color-mix(in srgb, var(--pu-accent) 12%, transparent);
        color: var(--pu-accent);
        font: inherit;
        font-size: var(--pu-fs-13);
        font-weight: 600;
        cursor: pointer;
        --mdc-icon-size: 18px;
      }
      .chip:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }
      .confirm {
        margin: 0 0 12px;
        font-weight: 600;
        line-height: 1.5;
      }
      .empty {
        margin: 8px 2px;
      }
      .pbtn[disabled] {
        opacity: 0.45;
        cursor: default;
      }
    `
		];
	}
});
// src/pulse-change-sheet.ts
var hi = 365;
j("pulse-change-sheet", class extends k {
	static {
		this.properties = {
			open: { type: Boolean },
			name: { type: String },
			at: { type: Number },
			language: { type: String },
			timeZone: { attribute: !1 },
			now: { type: Number },
			day: { state: !0 },
			confirming: { state: !0 }
		};
	}
	constructor() {
		super(), this.open = !1, this.name = "", this.at = 0, this.language = "en", this.timeZone = void 0, this.now = 0, this.day = "", this.confirming = !1;
	}
	willUpdate(e) {
		e.has("open") && this.open && (this.day = this.recorded, this.confirming = !1);
	}
	get today() {
		return K(this.now, this.timeZone);
	}
	get recorded() {
		return K(this.at, this.timeZone);
	}
	get earliest() {
		return K(this.now - hi * 86400, this.timeZone);
	}
	ready() {
		return Dr(this.day, this.recorded, this.today, this.earliest);
	}
	save() {
		if (!this.ready()) return;
		let e = Er(this.day, this.today);
		e !== null && this.dispatchEvent(new CustomEvent("change-move", { detail: { at: e } }));
	}
	render() {
		let e = this.language, t = It(e, this.at, this.timeZone);
		return C`<pulse-sheet
      .open=${this.open}
      .heading=${N(e, "change_title")}
      .language=${e}
      @closed=${() => this.dispatchEvent(new CustomEvent("closed"))}
    >
      ${this.confirming ? C`<p class="confirm">${N(e, "change_delete_confirm", {
			day: t,
			name: this.name
		})}</p>
              <button slot="footer" class="pbtn" type="button" @click=${() => {
			this.confirming = !1;
		}}>${N(e, "batch_back")}</button>
              <button slot="footer" class="pbtn danger" type="button" @click=${() => this.dispatchEvent(new CustomEvent("change-remove"))}>
                <ha-icon icon="mdi:trash-can-outline"></ha-icon>${N(e, "change_delete_go")}
              </button>` : C`<div class="body">
                <p class="who muted">${this.name}</p>
                <div class="list">
                  <label class="row">
                    <span class="label">${N(e, "batch_day")}</span>
                    <input
                      class="date"
                      type="date"
                      .value=${this.day}
                      min=${this.earliest}
                      max=${this.today}
                      @input=${(e) => {
			e.target instanceof HTMLInputElement && (this.day = e.target.value);
		}}
                    />
                  </label>
                  <button class="row action danger" type="button" @click=${() => {
			this.confirming = !0;
		}}>
                    <span class="label">${N(e, "change_delete")}</span>
                  </button>
                </div>
              </div>
              <button slot="footer" class="pbtn primary" type="button" ?disabled=${!this.ready()} @click=${() => this.save()}>
                ${N(e, "tpl_save")}
              </button>`}
    </pulse-sheet>`;
	}
	static {
		this.styles = [
			q,
			J,
			o`
      .body {
        display: grid;
        gap: 12px;
      }
      .who {
        margin: 0 2px;
      }
      .date {
        min-height: 36px;
        padding: 0 8px;
        border: 0;
        border-radius: 8px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        color-scheme: light dark;
      }
      .confirm {
        margin: 0 0 12px;
        font-weight: 600;
        line-height: 1.5;
      }
      .row.action.danger,
      .pbtn.danger {
        color: var(--pu-crit);
      }
      .pbtn[disabled] {
        opacity: 0.45;
        cursor: default;
      }
    `
		];
	}
}), j("pulse-switch-sheet", class extends k {
	static {
		this.properties = {
			open: { type: Boolean },
			language: { type: String },
			current: { attribute: !1 },
			choices: { attribute: !1 },
			query: { state: !0 }
		};
	}
	constructor() {
		super(), this.open = !1, this.language = "en", this.current = null, this.choices = null, this.query = "";
	}
	willUpdate(e) {
		e.has("open") && this.open && (this.query = "");
	}
	pick(e) {
		this.dispatchEvent(new CustomEvent("pick", { detail: { entity: e } }));
	}
	renderList() {
		let e = this.language;
		if (this.choices === null) return C`<p class="empty muted">${N(e, "manual_loading")}</p>`;
		let t = Or(this.choices, this.query);
		return t.length ? C`<div class="list">
      ${t.map((e) => C`<button class="row" type="button" aria-pressed=${e.entity_id === this.current ? "true" : "false"} @click=${() => this.pick(e.entity_id)}>
          <span class="label">${e.name}<small>${[e.device, e.area].filter(Boolean).join(" · ") || e.entity_id}</small></span>
          ${e.entity_id === this.current ? C`<ha-icon class="check" icon="mdi:check"></ha-icon>` : E}
        </button>`)}
    </div>` : C`<p class="empty muted">${N(e, "manual_no_match")}</p>`;
	}
	render() {
		let e = this.language;
		return C`<pulse-sheet
      .open=${this.open}
      .heading=${N(e, "power_switch")}
      .language=${e}
      @closed=${() => this.dispatchEvent(new CustomEvent("closed"))}
    >
      <p class="intro muted">${N(e, "power_switch_intro")}</p>
      <input
        class="search"
        type="search"
        autocomplete="off"
        spellcheck="false"
        .placeholder=${N(e, "manual_search")}
        aria-label=${N(e, "manual_search")}
        .value=${this.query}
        @input=${(e) => {
			e.target instanceof HTMLInputElement && (this.query = e.target.value);
		}}
      />
      ${this.current ? C`<div class="list none">
              <button class="row action" type="button" @click=${() => this.pick(null)}>
                <span class="label">${N(e, "power_switch_remove")}</span>
              </button>
            </div>` : E}
      ${this.renderList()}
    </pulse-sheet>`;
	}
	static {
		this.styles = [
			q,
			J,
			o`
      .intro {
        margin: 0 0 12px;
        line-height: 1.5;
      }
      .search {
        display: block;
        width: 100%;
        min-height: var(--pu-hit);
        margin-bottom: 12px;
        padding: 0 14px;
        box-sizing: border-box;
        border: 1px solid transparent;
        border-radius: 12px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
      }
      .search:focus {
        outline: none;
        border-color: var(--pu-accent);
      }
      .none {
        margin-bottom: 12px;
      }
      .check {
        flex: none;
        color: var(--pu-accent);
      }
      .empty {
        margin: 8px 2px;
        font-size: var(--pu-fs-15);
      }
    `
		];
	}
});
// src/pulse-stock-sheet.ts
var gi = "\0other";
j("pulse-stock-sheet", class extends k {
	static {
		this.properties = {
			open: { type: Boolean },
			language: { type: String },
			rows: { attribute: !1 },
			types: { attribute: !1 },
			devices: { attribute: !1 },
			shown: { state: !0 },
			other: { state: !0 },
			typing: { state: !0 }
		};
	}
	constructor() {
		super(), this.open = !1, this.language = "en", this.rows = [], this.types = [], this.devices = [], this.shown = null, this.other = "", this.typing = !1;
	}
	send(e) {
		this.dispatchEvent(new CustomEvent("stock", { detail: e }));
	}
	stepper(e, t, n) {
		let r = this.language;
		return C`<span class="stepper" role="group" aria-label=${t}>
      <button type="button" class="step" aria-label=${N(r, "stock_fewer")} ?disabled=${e <= 0} @click=${() => n(e - 1)}>
        <ha-icon icon="mdi:minus"></ha-icon>
      </button>
      <input
        class="num"
        type="number"
        inputmode="numeric"
        min="0"
        max="9999"
        aria-label=${t}
        .value=${String(e)}
        @change=${(e) => {
			let t = e.target.value;
			n(Math.max(0, Math.min(9999, Math.round(Number(t) || 0))));
		}}
      />
      <button type="button" class="step" aria-label=${N(r, "stock_more")} ?disabled=${e >= 9999} @click=${() => n(e + 1)}>
        <ha-icon icon="mdi:plus"></ha-icon>
      </button>
    </span>`;
	}
	renderType(e) {
		let t = this.language, n = N(t, "stock_info", {
			installed: e.installed,
			need: e.need
		});
		if (!e.devices?.length) return C`<span class="label">${e.type}<small>${n}</small></span>`;
		let r = this.shown === e.type;
		return C`<button
      type="button"
      class="label unfold"
      aria-expanded=${r ? "true" : "false"}
      aria-label=${`${N(t, "stock_devices", { type: e.type })}, ${n}`}
      @click=${() => {
			this.shown = r ? null : e.type;
		}}
    >
      ${e.type}<small>${n}<ha-icon class=${r ? "open" : ""} icon="mdi:chevron-down"></ha-icon></small>
    </button>`;
	}
	renderDevices(e) {
		if (this.shown !== e.type) return E;
		let t = this.language;
		return Mr(e, this.devices).map((e) => C`<button
        type="button"
        class="row device"
        @click=${() => this.dispatchEvent(new CustomEvent("device", { detail: { id: e.id } }))}
      >
        <span class="label">${e.name}${e.area ? C`<small>${e.area}</small>` : E}</span>
        <span class="value">${e.count === 1 ? N(t, "stock_batteries_one") : N(t, "stock_batteries", { count: e.count })}</span>
        <ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
      </button>`);
	}
	renderRow(e) {
		let t = this.language;
		if (!e.tracked) return C`<div class="row">
        ${this.renderType(e)}
        <button type="button" class="pbtn" @click=${() => this.send({
			battery_type: e.type,
			count: 0
		})}>
          ${N(t, "stock_count")}
        </button>
      </div>${this.renderDevices(e)}`;
		let n = e.count ?? 0, r = e.min ?? 0;
		return C`<div class="row tracked">
      <div class="head">
        ${this.renderType(e)}
        ${e.buy ? C`<span class="buy t-warn">${N(t, "stock_to_buy", { count: e.buy })}</span>` : E}
        ${this.stepper(n, `${e.type} ${N(t, "stock_count")}`, (t) => this.send({
			battery_type: e.type,
			count: t
		}))}
      </div>
      <div class="head sub">
        <span class="label"><span class="muted">${N(t, "stock_reserve")}</span><small>${N(t, "stock_reserve_hint")}</small></span>
        ${this.stepper(r, `${e.type} ${N(t, "stock_reserve")}`, (t) => this.send({
			battery_type: e.type,
			minimum: t || null
		}))}
      </div>
      <button type="button" class="stop" @click=${() => this.send({
			battery_type: e.type,
			remove: !0
		})}>
        ${N(t, "stock_stop")}
      </button>
    </div>${this.renderDevices(e)}`;
	}
	addOther() {
		let e = this.other.trim();
		e && (this.send({
			battery_type: e,
			count: 0
		}), this.other = "", this.typing = !1);
	}
	renderAdd(e) {
		let t = this.language, n = [
			{
				value: "",
				label: N(t, "stock_pick")
			},
			...this.types.filter((t) => !e.has(t)).map((e) => ({
				value: e,
				label: e
			})),
			{
				value: gi,
				label: N(t, "stock_other_type")
			}
		];
		return C`<div class="list add">
      <div class="row">
        <span class="label">${N(t, "stock_add_type")}</span>
        <pulse-picker
          .language=${t}
          .label=${N(t, "stock_add_type")}
          .value=${this.typing ? gi : ""}
          .options=${n}
          @change=${(e) => {
			let t = e.detail.value;
			t === gi ? (this.typing = !0, this.updateComplete.then(() => this.renderRoot.querySelector(".field")?.focus())) : t && (this.typing = !1, this.send({
				battery_type: t,
				count: 0
			}));
		}}
        ></pulse-picker>
      </div>
      ${this.typing ? C`<form
              class="row other"
              @submit=${(e) => {
			e.preventDefault(), this.addOther();
		}}
            >
              <input
                class="field"
                maxlength="32"
                autocomplete="off"
                .placeholder=${N(t, "stock_other")}
                aria-label=${N(t, "stock_other")}
                .value=${this.other}
                @input=${(e) => {
			this.other = e.target.value;
		}}
              />
              <button type="submit" class="pbtn primary" ?disabled=${!this.other.trim()}>${N(t, "stock_add")}</button>
            </form>` : E}
    </div>`;
	}
	render() {
		let e = this.language, t = new Set(this.rows.map((e) => e.type));
		return C`<pulse-sheet
      .open=${this.open}
      .heading=${N(e, "stock")}
      .language=${e}
      @closed=${() => {
			this.typing = !1, this.other = "", this.shown = null, this.dispatchEvent(new CustomEvent("closed"));
		}}
    >
      <p class="intro muted">${N(e, "stock_intro")}</p>
      ${this.rows.length ? C`<div class="list">${this.rows.map((e) => this.renderRow(e))}</div>` : E}
      ${this.renderAdd(t)}
    </pulse-sheet>`;
	}
	static {
		this.styles = [
			q,
			J,
			o`
      .intro {
        margin: 0 0 12px;
        line-height: 1.5;
      }
      .row.tracked {
        display: grid;
        gap: 4px;
        padding-block: 10px;
      }
      .head {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .head.sub .label {
        font-size: var(--pu-fs-13);
      }
      .unfold {
        min-height: var(--pu-hit);
        align-content: center;
        padding: 0;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .unfold:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
        border-radius: 8px;
      }
      .unfold ha-icon {
        display: inline-flex;
        margin-inline-start: 2px;
        vertical-align: -3px;
        --mdc-icon-size: 16px;
      }
      .unfold ha-icon.open {
        transform: rotate(180deg);
      }
      .row.device {
        padding-inline-start: 32px;
        font-size: var(--pu-fs-15);
      }
      .buy {
        flex: none;
        font-size: var(--pu-fs-13);
        font-weight: 600;
      }
      .stepper {
        flex: none;
        display: inline-flex;
        align-items: center;
        border-radius: 12px;
        background: var(--pu-fill);
      }
      .step {
        display: grid;
        place-items: center;
        width: var(--pu-hit);
        height: var(--pu-hit);
        border: 0;
        background: none;
        color: var(--primary-text-color);
        cursor: pointer;
        --mdc-icon-size: 18px;
      }
      .step:disabled {
        opacity: 0.35;
        cursor: default;
      }
      .stepper .num {
        width: 3.2em;
        border: 0;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        font-variant-numeric: tabular-nums;
        text-align: center;
        -moz-appearance: textfield;
      }
      .stepper .num::-webkit-inner-spin-button,
      .stepper .num::-webkit-outer-spin-button {
        -webkit-appearance: none;
        margin: 0;
      }
      .stop {
        justify-self: start;
        padding: 4px 0;
        border: 0;
        background: none;
        color: var(--pu-muted);
        font: inherit;
        font-size: var(--pu-fs-13);
        cursor: pointer;
      }
      .add {
        margin-top: 12px;
      }
      .row.other {
        gap: 8px;
      }
      .field {
        flex: 1;
        min-width: 0;
        min-height: var(--pu-hit);
        padding: 0 14px;
        box-sizing: border-box;
        border: 1px solid transparent;
        border-radius: 12px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
      }
      .field:focus,
      .stepper .num:focus {
        outline: none;
        border-color: var(--pu-accent);
      }
    `
		];
	}
});
// src/pulse-heartbeat.ts
var _i = 1e3, vi = 24, yi = [
	3,
	6,
	9,
	12,
	15,
	18,
	21
];
function bi(e) {
	return e.reduce((e, t) => e + t.reduce((e, t) => e + (t ?? 0), 0), 0);
}
j("pulse-heartbeat", class extends k {
	static {
		this.properties = {
			bins: { attribute: !1 },
			dayStarts: { attribute: !1 },
			binMinutes: { type: Number },
			now: { type: Number },
			silentSince: {
				type: Number,
				attribute: !1
			},
			noData: { attribute: !1 },
			reached: { attribute: !1 },
			selected: { type: Number },
			silence: {
				type: String,
				reflect: !0
			},
			language: { type: String },
			timeZone: { attribute: !1 },
			tone: {
				type: String,
				reflect: !0
			},
			beating: { state: !0 }
		};
	}
	constructor() {
		super(), this.bins = [], this.dayStarts = [], this.binMinutes = 15, this.now = 0, this.silentSince = -1, this.noData = [], this.reached = [], this.selected = -1, this.silence = "crit", this.language = "en", this.timeZone = void 0, this.tone = "ok", this.beating = !1;
	}
	willUpdate(e) {
		if (!e.has("bins")) return;
		let t = e.get("bins");
		Array.isArray(t) && t.length === this.bins.length && bi(this.bins) > bi(t) && (this.beating = !0);
	}
	pick(e) {
		this.dispatchEvent(new CustomEvent("pick-day", { detail: { start: e } }));
	}
	row(e, t, n, r) {
		let i = n - t, a = (e) => `${(e / i * 100).toFixed(2)}%`, o = (e) => (e / i * _i).toFixed(1), s = Ft(t, n, yi, this.timeZone).map((e) => {
			let t = (e * _i).toFixed(1);
			return w`<line class="grid" x1=${t} x2=${t} y1="3" y2=${21}></line>`;
		}), c = E;
		this.silentSince > 0 && this.silentSince < n && this.now > t && (c = ir(Math.max(this.silentSince, t) - t, Math.min(this.now, n) - t, this.noData.map(([e, n]) => [e - t, n - t])).map(([e, t]) => w`<line class="silent" x1=${o(e)} x2=${o(t)} y1=${vi / 2} y2=${vi / 2}></line>`));
		let l = Yn(this.bins[e] ?? [], i, this.binMinutes).map((e) => C`<i class="tk" style=${`left: ${(e.at * 100).toFixed(2)}%; height: ${Xn(e.count)}px`}></i>`), u = this.noData.map(([e, n]) => [e - t, n - t]), d = i / 12, f = Array.from({ length: 12 }, (e, t) => t).filter((t) => fn(this.reached, e * 12 + t, 1)).flatMap((e) => ir((e + .22) * d, Math.min((e + .78) * d, this.now - t), u)).map(([e, t]) => C`<i class="rc" style=${`left: ${a(e)}; width: ${a(t - e)}`}></i>`), p = this.noData.map(([e, r]) => [Math.max(e, t), Math.min(r, n)]).filter(([e, t]) => t > e).map(([e, n]) => C`<span class="gap" style=${`left: ${a(e - t)}; width: ${a(n - e)}`}></span>`), m = this.now >= t && this.now < n, h = m ? C`<span
          class=${[
			"now",
			this.silentSince > 0 ? "silent" : "",
			this.beating ? "beat" : ""
		].join(" ")}
          style=${`left: ${a(this.now - t)}`}
          @animationend=${() => {
			this.beating = !1;
		}}
        ></span>` : E, g = new Intl.DateTimeFormat(this.language, {
			weekday: "short",
			...r ? { day: "numeric" } : {},
			...this.timeZone ? { timeZone: this.timeZone } : {}
		}).format(/* @__PURE__ */ new Date((t + n) / 2 * 1e3)).replace(".", ""), ee = bi([this.bins[e] ?? []]);
		return C`<button
      class="r"
      type="button"
      aria-pressed=${t === this.selected ? "true" : "false"}
      aria-label=${N(this.language, "times_day", {
			day: g,
			count: ee
		})}
      @click=${() => this.pick(t)}
    >
      <span class=${m ? "mono today" : "mono"}>${g}</span>
      <span class="track">
        ${p}
        ${f}
        <svg viewBox="0 0 ${_i} ${vi}" preserveAspectRatio="none" aria-hidden="true">${s}${c}</svg>
        <span class="ticks">${l}</span>
        ${h}
      </span>
    </button>`;
	}
	render() {
		let e = Math.max(0, this.dayStarts.length - 1), t = bi(this.bins), n = Array.from({ length: e }, (t, n) => this.row(n, this.dayStarts[n] ?? 0, this.dayStarts[n + 1] ?? 0, e > 7));
		return C`<div class=${e > 7 ? "cal long" : "cal"} role="group" aria-label=${N(this.language, "heartbeat_aria", {
			count: t,
			days: e
		})}>
      ${n}
      <div class="x mono" aria-hidden="true"><span></span><div><span>0</span><span>6</span><span>12</span><span>18</span><span>24</span></div></div>
    </div>`;
	}
	static {
		this.styles = [
			q,
			Y,
			o`
      :host {
        display: block;
        --tick: var(--pu-accent);
        --silent: var(--pu-crit);
      }
      :host([silence='warn']) {
        --silent: var(--pu-warn);
      }
      :host([tone='neutral']) {
        --tick: var(--pu-neutral);
      }
      :host([tone='muted']) {
        --tick: color-mix(in srgb, var(--pu-muted) 60%, transparent);
      }
      .cal {
        display: grid;
        gap: 4px;
      }
      .r {
        display: grid;
        grid-template-columns: var(--day, 28px) minmax(0, 1fr);
        gap: 8px;
        align-items: center;
        height: 24px;
        width: 100%;
        padding: 0;
        border: 0;
        border-radius: 6px;
        font: inherit;
        text-align: start;
        color: inherit;
        background: transparent;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .cal.long {
        --day: 48px;
      }
      .r[aria-pressed='true'] {
        background: color-mix(in srgb, var(--pu-accent) 12%, transparent);
        box-shadow: 0 0 0 2px color-mix(in srgb, var(--pu-accent) 12%, transparent);
      }
      .r:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }
      @media (hover: hover) {
        .r:not([aria-pressed='true']):hover {
          background: color-mix(in srgb, var(--pu-ink) 5%, transparent);
        }
      }
      .r > .mono {
        white-space: nowrap;
        font-size: 12px;
        color: var(--pu-muted);
      }
      .r > .mono.today {
        color: var(--pu-ink);
        font-weight: 600;
      }
      .track {
        display: block;
        position: relative;
        min-width: 0;
        height: 24px;
      }
      svg {
        position: absolute;
        inset: 0;
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      .grid {
        stroke: var(--pu-line);
        stroke-width: 1;
        vector-effect: non-scaling-stroke;
      }
      .silent {
        stroke: var(--silent);
        stroke-width: 2.5;
        stroke-dasharray: 5 5;
        vector-effect: non-scaling-stroke;
      }
      .ticks {
        position: absolute;
        inset: 0;
        filter: drop-shadow(
          0 0 4px color-mix(in srgb, var(--tick) var(--pu-glow-strength), transparent)
        );
      }
      /* Same place and width as the marks of the rhythm bar: 56 % of a two hour window */
      .rc {
        position: absolute;
        top: 50%;
        height: 3px;
        border-radius: 1.5px;
        background: color-mix(in srgb, var(--tick) 50%, transparent);
        transform: translateY(-50%);
      }
      .tk {
        position: absolute;
        top: 50%;
        width: 3px;
        margin-left: -1.5px;
        border-radius: 1.5px;
        background: var(--tick);
        transform: translateY(-50%);
      }
      .now {
        position: absolute;
        top: 50%;
        width: 8px;
        height: 8px;
        margin: -4px 0 0 -4px;
        border-radius: 50%;
        background: var(--pu-accent);
      }
      .now.silent {
        background: var(--silent);
      }
      @media (prefers-reduced-motion: no-preference) {
        .now.beat {
          animation: beat 600ms ease-out;
        }
      }
      @keyframes beat {
        30% {
          transform: scale(1.8);
          box-shadow: 0 0 0 4px color-mix(in srgb, var(--pu-accent) 30%, transparent);
        }
      }
      .gap {
        position: absolute;
        top: 2px;
        bottom: 2px;
        border-radius: 4px;
        background: repeating-linear-gradient(
          -45deg,
          color-mix(in srgb, var(--pu-ink) 13%, transparent) 0 1.5px,
          transparent 1.5px 6px
        );
      }
      .x {
        display: grid;
        grid-template-columns: var(--day, 28px) minmax(0, 1fr);
        gap: 8px;
        margin-top: 4px;
        font-size: var(--pu-fs-11);
        color: var(--pu-faint);
      }
      .x div {
        display: flex;
        justify-content: space-between;
      }
    `
		];
	}
});
// src/pulse-rhythm.ts
var xi = 480, Si = 1e3, Ci = 26;
function wi(e, t) {
	return e === t ? !0 : !Array.isArray(e) || !Array.isArray(t) || e.length !== t.length ? !1 : e.every((e, n) => {
		let r = t[n];
		return Array.isArray(e) ? wi(e, r) : e === r;
	});
}
function Ti(e) {
	return e.reduce((e, t) => e + (t ?? 0), 0);
}
j("pulse-rhythm", class extends k {
	static {
		this.properties = {
			buckets: {
				attribute: !1,
				hasChanged: (e, t) => !wi(e, t)
			},
			tone: {
				type: String,
				reflect: !0
			},
			learning: {
				type: Boolean,
				reflect: !0
			},
			silentFrom: {
				type: Number,
				attribute: !1
			},
			flag: { type: String },
			reached: {
				attribute: !1,
				hasChanged: (e, t) => !wi(e, t)
			},
			gaps: {
				attribute: !1,
				hasChanged: (e, t) => !wi(e, t)
			},
			days: { type: Number },
			narrow: { state: !0 },
			width: { state: !0 }
		};
	}
	constructor() {
		super(), this.observer = null, this.growAt = -1, this.buckets = [], this.tone = "ok", this.learning = !1, this.silentFrom = -1, this.flag = "", this.reached = [], this.gaps = [], this.days = 7, this.narrow = !1, this.width = 0;
	}
	connectedCallback() {
		super.connectedCallback(), this.observer = new ResizeObserver((e) => {
			let t = e[0]?.contentRect.width ?? 0, n = t > 0 && t < xi;
			n !== this.narrow && (this.narrow = n), Math.abs(t - this.width) >= 8 && (this.width = t);
		}), this.observer.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer?.disconnect(), this.observer = null;
	}
	willUpdate(e) {
		if (!e.has("buckets")) return;
		let t = e.get("buckets");
		Array.isArray(t) && t.length === this.buckets.length ? Ti(this.buckets) > Ti(t) && (this.growAt = this.buckets.findLastIndex((e) => (e ?? 0) > 0)) : this.growAt = -1;
	}
	render() {
		let e = this.narrow && this.buckets.length > 48 ? 2 : 1, t = e > 1 ? Mn(this.buckets, Math.ceil(this.buckets.length / 2)) : this.buckets, n = t.length || 1, r = this.silentFrom >= 0 ? Math.ceil(this.silentFrom / e) : -1, i = xt(t), a = Si / n, o = a * .56, s = i.indexOf(null), c = s < 0 ? n : s, l = this.tone === "warn" || this.tone === "crit", u = this.growAt >= 0 ? Math.floor(this.growAt / e) : -1, d = -1;
		if (l && r >= 0) for (let e = 0; e < Math.min(r, n); e++) (i[e] ?? 0) > 0 && (d = e);
		let f = l && r < 0 && c > 0 ? c - 1 : -1, p = (e) => {
			let t = (e + .5) / n;
			return this.gaps.some(([e, n]) => t >= e && t <= n);
		}, m = [], h = [];
		if (i.forEach((t, n) => {
			if (t === null || n === f || r >= 0 && n >= r && t === 0 || t === 0 && p(n)) return;
			let i = (n * a + (a - o) / 2).toFixed(1);
			if (t === 0) {
				m.push(w`<rect class=${fn(this.reached, n, e) ? "zero reach" : "zero"} x=${i} y=${(Ci / 2 - 1.5).toFixed(1)} width=${o.toFixed(1)} height="3" rx="1.5"></rect>`);
				return;
			}
			let s = Math.max(4, 6 + t * 20), c = l ? n === d || r >= 0 && n >= r : this.tone === "ok", g = w`<rect class=${[
				l && !c ? "n" : "",
				this.learning ? "dash" : "",
				n === u ? "grow" : ""
			].join(" ")} x=${i} y=${((Ci - s) / 2).toFixed(1)} width=${o.toFixed(1)} height=${s.toFixed(1)} rx=${(o / 2).toFixed(1)}></rect>`;
			(c ? h : m).push(g);
		}), f >= 0 && h.push(w`<rect class="mark" x=${(f * a + (a - o) / 2).toFixed(1)} y="1" width=${o.toFixed(1)} height=${24} rx=${(o / 2).toFixed(1)}></rect>`), r >= 0 && r < c) for (let [e, t] of ir(r / n, c / n, this.gaps)) h.push(w`<line class="silent" x1=${(e * Si).toFixed(1)} x2=${(t * Si).toFixed(1)} y1=${Ci / 2} y2=${Ci / 2}></line>`);
		let g = Array.from({ length: Math.max(0, this.days - 1) }, (e, t) => {
			let n = ((t + 1) / this.days * Si).toFixed(1);
			return w`<line class="day" x1=${n} x2=${n} y1="1" y2=${25}></line>`;
		});
		return C`${this.gaps.map(([e, t]) => C`<span class="gap" style=${`left: ${(e * 100).toFixed(2)}%; width: ${((t - e) * 100).toFixed(2)}%`}></span>`)}<svg class="base" viewBox="0 0 ${Si} ${Ci}" preserveAspectRatio="none" aria-hidden="true">${g}${m}</svg><svg class="hot" viewBox="0 0 ${Si} ${Ci}" preserveAspectRatio="none" aria-hidden="true">${h}</svg>${this.renderFlag(r, c, n, (e) => `${(e / n * 100).toFixed(2)}%`)}`;
	}
	renderFlag(e, t, n, r) {
		return this.flag ? e >= 0 ? (t - e) / n * this.width < 140 ? E : C`<span class="flag-area" style=${`left: max(0px, min(${r(e)}, calc(${r(t)} - 176px))); right: calc(100% - ${r(t)})`}>
        <span class="flag">${this.flag}</span>
      </span>` : this.width < 300 ? E : C`<span class="flag-area at-end" style=${`right: calc(100% - ${r(t)})`}>
      <span class="flag">${this.flag}</span>
    </span>` : E;
	}
	static {
		this.styles = [q, o`
      :host {
        position: relative;
        display: block;
        min-width: 0;
        height: var(--rhythm-height, 26px);
        --bar: var(--pu-accent);
        --silent: var(--pu-crit);
        --pill-bg: color-mix(in srgb, var(--pu-crit) 88%, #000);
        --pill-ink: #fff;
      }
      :host([tone='warn']) {
        --bar: var(--pu-warn);
        /* Stille unter Beobachtung: dieselbe Farbe wie der Status, nicht Rot */
        --silent: var(--pu-warn);
        --pill-bg: var(--pu-warn);
        --pill-ink: #231a00;
      }
      :host([tone='crit']) {
        --bar: var(--pu-crit);
      }
      :host([tone='muted']) {
        --bar: color-mix(in srgb, var(--pu-muted) 55%, transparent);
        --pill-bg: color-mix(in srgb, var(--pu-ink) 9%, var(--primary-background-color, #fff));
        --pill-ink: var(--pu-muted);
      }
      svg {
        position: absolute;
        inset: 0;
        display: block;
        width: 100%;
        height: 100%;
        overflow: visible;
      }
      /* Leuchten nur dunkel (Stärke vom Panel) und nur in der Statusfarbe */
      svg.hot {
        filter: drop-shadow(
          0 0 5px color-mix(in srgb, var(--bar) var(--pu-glow-strength), transparent)
        );
      }
      rect {
        fill: var(--bar);
      }
      rect.n {
        fill: var(--pu-neutral);
      }
      rect.zero {
        fill: var(--pu-track);
      }
      rect.reach {
        fill: color-mix(in srgb, var(--bar) 50%, transparent);
      }
      rect.dash {
        fill: none;
        stroke: var(--bar);
        stroke-width: 1.5;
        stroke-dasharray: 2 2;
        vector-effect: non-scaling-stroke;
      }
      rect.grow {
        transform-box: fill-box;
        transform-origin: center;
      }
      @media (prefers-reduced-motion: no-preference) {
        rect.grow {
          animation: grow 180ms ease-out;
        }
      }
      @keyframes grow {
        from {
          transform: scaleY(0.4);
        }
      }
      .day {
        stroke: var(--pu-line);
        stroke-width: 1;
        vector-effect: non-scaling-stroke;
      }
      .silent {
        stroke: var(--silent);
        stroke-width: 2.5;
        stroke-dasharray: 6 6;
        vector-effect: non-scaling-stroke;
      }
      .gap {
        position: absolute;
        top: 3px;
        bottom: 3px;
        border-radius: 4px;
        background: repeating-linear-gradient(
          -45deg,
          color-mix(in srgb, var(--pu-ink) 12%, transparent) 0 1.5px,
          transparent 1.5px 6px
        );
      }
      .flag-area {
        position: absolute;
        top: 0;
        bottom: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 0;
        pointer-events: none;
      }
      .flag-area.at-end {
        left: 0;
        justify-content: flex-end;
      }
      .flag {
        padding: 3px 10px;
        border-radius: var(--pu-r-full);
        background: var(--pill-bg);
        color: var(--pill-ink);
        font-size: 12px;
        font-weight: 700;
        line-height: 1.25;
        white-space: nowrap;
        pointer-events: none;
      }
    `];
	}
});
// src/pulse-device-sheet.ts
var Ei = 260, Di = "pulse.heartbeatDays";
function Oi() {
	try {
		let e = Number(window.localStorage.getItem(Di));
		return Rn.find((t) => t === e) ?? 7;
	} catch {
		return 7;
	}
}
function ki(e) {
	return L(e.status) === "warn" ? "warn" : "crit";
}
function Ai(e) {
	return e.ignored ? "muted" : L(e.status) === "ok" ? "ok" : "neutral";
}
var ji = Array.from({ length: 12 }, (e, t) => ({
	value: String(t + 1),
	label: String(t + 1)
})), Mi = {
	nimh: "chem_nimh",
	alkaline: "chem_alkaline",
	lithium: "chem_lithium",
	builtin: "chem_builtin",
	none: "chem_none"
};
j("pulse-device-sheet", class extends k {
	static {
		this.properties = {
			device: { attribute: !1 },
			devices: { attribute: !1 },
			language: { type: String },
			now: { type: Number },
			stripStart: { type: Number },
			stripDays: { type: Number },
			dayStarts: { attribute: !1 },
			timeZone: { attribute: !1 },
			timeFormat: { attribute: !1 },
			bucketHours: { type: Number },
			fetchHeartbeat: { attribute: !1 },
			fetchTimes: { attribute: !1 },
			beat: { state: !0 },
			range: { state: !0 },
			timesDay: { state: !0 },
			times: { state: !0 },
			timesError: { state: !0 },
			batteryTypes: { attribute: !1 },
			chemistries: { attribute: !1 },
			noData: { attribute: !1 },
			open: { type: Boolean },
			readonly: { type: Boolean },
			settingsOpen: { state: !0 },
			beatError: { state: !0 },
			allChanges: { state: !0 }
		};
	}
	constructor() {
		super(), this.gapsOf = F(Gn), this.changesFor = "", this.beatKey = "", this.onSettingsToggle = (e) => {
			let t = e.currentTarget;
			if (!(t instanceof HTMLDetailsElement) || (this.settingsOpen = t.open, !t.open)) return;
			let n = CSS.supports("interpolate-size", "allow-keywords");
			window.setTimeout(() => t.scrollIntoView({
				block: "nearest",
				behavior: "smooth"
			}), n ? Ei : 0);
		}, this.device = null, this.devices = [], this.language = "en", this.now = 0, this.stripStart = 0, this.stripDays = 7, this.dayStarts = [], this.timeZone = void 0, this.timeFormat = void 0, this.bucketHours = 2, this.fetchHeartbeat = null, this.fetchTimes = null, this.range = Oi(), this.timesDay = null, this.times = null, this.timesError = !1, this.beat = null, this.batteryTypes = [], this.chemistries = [], this.noData = [], this.open = !1, this.readonly = !1, this.settingsOpen = !1, this.beatError = !1, this.allChanges = !1;
	}
	willUpdate(e) {
		if (e.has("device") && this.device && this.device.id !== this.changesFor && (this.changesFor = this.device.id, this.allChanges = !1, this.timesDay = null), !e.has("device") && !e.has("open") && !e.has("stripStart") && !e.has("range")) return;
		let t = this.device;
		if (!this.open || !t) {
			this.beatKey = "", this.timesDay = null;
			return;
		}
		let n = `${t.id}|${t.last_activity ?? ""}|${this.dayStarts[0] ?? this.stripStart}|${this.range}`;
		n !== this.beatKey && (this.beat && t.id in this.beat.devices && this.beat.days === this.range || (this.beat = null), this.beatKey = n, this.beatError = !1, this.loadBeat(t.id, n));
	}
	async loadBeat(e, t) {
		if (!this.fetchHeartbeat) return;
		let n = null;
		try {
			n = Jn(await this.fetchHeartbeat([e], this.range));
		} catch {
			n = null;
		}
		t === this.beatKey && (n ? (this.beat = n, this.timesDay !== null && (n.dayStarts.slice(0, -1).includes(this.timesDay) ? this.loadTimes(e, this.timesDay) : this.timesDay = null)) : this.beat || (this.beatError = !0));
	}
	async loadTimes(e, t) {
		if (!this.fetchTimes) return;
		let n = null;
		try {
			n = Vn(await this.fetchTimes(e, t));
		} catch {
			n = null;
		}
		this.device?.id === e && this.timesDay === t && (n && (this.times = n), this.timesError = !n && !this.times);
	}
	pickRange(e) {
		this.range = e;
		try {
			window.localStorage.setItem(Di, String(e));
		} catch {}
	}
	showTimes(e, t) {
		t !== this.timesDay && (this.timesDay = t, this.times = null, this.timesError = !1, t !== null && this.loadTimes(e, t));
	}
	reloadBeat(e) {
		this.beatError = !1, this.loadBeat(e, this.beatKey);
	}
	fire(e, t) {
		this.dispatchEvent(new CustomEvent(e, {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	change(e) {
		this.device && this.fire("device-change", {
			id: this.device.id,
			changes: e
		});
	}
	picker(e, t, n, r, i) {
		if (this.readonly) {
			let r = n.find((e) => e.value === t)?.label ?? t;
			return C`<div class="row">
        <span class="label">${e}${i ? C`<small>${i}</small>` : E}</span>
        <span class="value">${r}</span>
      </div>`;
		}
		return C`<div class="row">
      <span class="label">${e}${i ? C`<small>${i}</small>` : E}</span>
      <pulse-picker
        .language=${this.language}
        .label=${e}
        .value=${t}
        .options=${n}
        searchable
        @change=${(e) => r(e.detail.value)}
      ></pulse-picker>
    </div>`;
	}
	switchRow(e, t, n, r, i) {
		return this.readonly || i ? C`<div class="row">
        <span class="label">${e}<small>${i ?? t}</small></span>
        <span class="value">${N(this.language, n ? "on" : "off")}</span>
      </div>` : C`<div
      class="row tappable"
      role="switch"
      tabindex="0"
      aria-checked=${n ? "true" : "false"}
      @click=${() => r(!n)}
      @keydown=${(e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), r(!n));
		}}
    >
      <span class="label">${e}<small>${t}</small></span>
      <ha-switch tabindex="-1" aria-hidden="true" .checked=${n}></ha-switch>
    </div>`;
	}
	onLater(e, t) {
		let n = M(t);
		tn(n) && this.fire("later", {
			id: e.id,
			choice: n
		});
	}
	renderBody(e) {
		let t = this.language, n = e.battery, r = e.snooze_until !== null && e.snooze_until > this.now, i = n.flag ? N(t, n.low ? "battery_flag_low" : "battery_flag_ok") : n.level === null ? N(t, "unknown") : N(t, "unit_percent", { value: Math.round(n.level) }), a = n.type ? (n.count ?? 1) > 1 ? N(t, "battery_count_type", {
			count: n.count ?? 1,
			type: n.type
		}) : n.type : N(t, n.chemistry === "builtin" ? "stat_builtin" : "unknown"), o = this.timeZone, s = Fn(t, e, this.now), c = e.partner ? this.devices.find((t) => t.id === e.partner) ?? null : null, l = n.replaced.at(-1), u = this.beat, d = u?.devices[e.id] ?? null, f = u ? zn(u, e.id) : this.noData, p = this.gapsOf(f, this.dayStarts), m = Math.max(1, this.dayStarts.length - 1), h = u && u.days !== m && u.strips[e.id] ? u : null, g = h?.dayStarts ?? this.dayStarts, ee = R(e) === "ok" ? u?.reached[e.id] ?? [] : [], te = (t) => C`<pulse-rhythm .buckets=${t.strips[e.id] ?? []} tone=${R(e)} ?learning=${e.status === "learning" && !e.ignored} .reached=${ee} .gaps=${Gn(f, t.dayStarts)} .days=${t.days} .silentFrom=${Qn(e, t.dayStarts)}></pulse-rhythm>`, _ = (e) => C`<pulse-rhythm .buckets=${e.strip} tone=${R(e)} ?learning=${e.status === "learning" && !e.ignored} .reached=${dn(e)} .gaps=${p} .days=${m} .silentFrom=${Qn(e, this.dayStarts)}></pulse-rhythm>`, ne = c ? Ln(t, e, c) : "", re = [e.area, e.model].filter(Boolean).join(" · "), ie = or(t, n.forecast, n.forecast_reason === "untrusted" && !n.trusted ? null : n.forecast_reason), v = (n) => C`<button class=${n ? "pbtn primary" : "pbtn"} type="button" @click=${() => this.fire("replaced", { id: e.id })}>
        <ha-icon icon="mdi:battery-sync-outline"></ha-icon>${N(t, "replaced")}
      </button>`, ae = (n) => r && e.snooze_until !== null ? C`<span class="snoozed">
            <span class="muted small">${N(t, "snoozed_until", { when: U(t, e.snooze_until, this.now, o, this.timeFormat) })}</span>
            <button class="pbtn" type="button" @click=${() => this.fire("snooze-cancel", { id: e.id })}>${N(t, "snooze_cancel")}</button>
          </span>` : C`<ha-dropdown placement="bottom-start" @wa-select=${(t) => this.onLater(e, t)}>
            <button slot="trigger" class=${n ? "pbtn primary" : "pbtn"} type="button">
              <ha-icon icon="mdi:bell-sleep-outline"></ha-icon>${N(t, "later")}
            </button>
            ${en.map((e) => C`<ha-dropdown-item value=${e.value}>${N(t, e.value)}</ha-dropdown-item>`)}
          </ha-dropdown>`, oe = rn(e), y = e.mains === !0, se = Rt(t, e);
		return C`
      <header class="hero">
        ${re || e.cloud || y ? C`<p class="dname"><ha-icon .icon=${e.icon}></ha-icon><span>${re}</span>${e.cloud ? C`<span class="chip-cloud"><ha-icon icon="mdi:cloud-outline"></ha-icon>${N(t, "cloud_device")}</span>` : E}${e.manual ? C`<span class="chip-cloud"><ha-icon icon="mdi:plus-circle-outline"></ha-icon>${N(t, "manual_chip")}</span>` : y ? C`<span class="chip-cloud"><ha-icon icon="mdi:power-plug-outline"></ha-icon>${N(t, "mains_chip")}</span>` : E}</p>` : E}
        <h3 class=${`dhl ${s.tone === "accent" ? "grad" : `t-${s.tone}`}`}>${s.text}</h3>
        <p class="dtx">${In(t, e, this.now, o, this.timeFormat)}</p>
      </header>

      ${this.readonly ? C`<p class="ro muted small"><ha-icon icon="mdi:lock-outline"></ha-icon>${N(t, "read_only")}</p>` : E}
      ${$t(e) && !this.readonly ? C`<div class="buttons">
              ${y ? ae(!r) : oe ? C`${v(!0)}${ae(!1)}` : C`${ae(!r)}${v(!1)}`}
            </div>` : E}

      <section class="cal">
        <div class="hd">
          <span class="cap">${N(t, "heartbeat_title")}</span>
          <span class="range" role="group" aria-label=${N(t, "heartbeat_range")}>${Rn.map((e) => C`<button type="button" aria-pressed=${e === this.range ? "true" : "false"} @click=${() => this.pickRange(e)}>${N(t, "heartbeat_days", { days: e })}</button>`)}</span>
          <span class="legend">
            <span>${N(t, "heartbeat_legend")}</span>
            ${ee.length ? C`<span>${N(t, "heartbeat_reach_legend")}</span>` : E}
            ${f.length ? C`<span class="lg-gap"><i aria-hidden="true"></i>${N(t, u?.knownFrom[e.id] === void 0 ? "no_data_legend" : "heartbeat_hatch_legend")}</span>` : E}
          </span>
        </div>
        <div class="bar">
          ${h ? te(h) : _(e)}
          <div class="axis mono" aria-hidden="true" style=${`grid-template-columns: ${Mt(g)}`}>${Bn(jt(t, g, o)).map((e) => C`<span>${e}</span>`)}</div>
        </div>
        ${d && u ? C`<pulse-heartbeat
                .bins=${d}
                .dayStarts=${u.dayStarts}
                .binMinutes=${u.binMinutes}
                .timeZone=${o}
                .now=${this.now}
                .silentSince=${$n(e, d, u.dayStarts, u.binMinutes)}
                .noData=${f}
                .reached=${ee}
                .selected=${this.timesDay ?? -1}
                @pick-day=${(t) => this.showTimes(e.id, t.detail.start === this.timesDay ? null : t.detail.start)}
                silence=${ki(e)}
                .language=${t}
                tone=${Ai(e)}
              ></pulse-heartbeat>${this.renderTimes(e, u)}` : this.beatError ? C`<div class="cal-err">
                  <span class="muted">${N(t, "heartbeat_failed")}</span>
                  <button class="pbtn" type="button" @click=${() => this.reloadBeat(e.id)}>${N(t, "reload")}</button>
                </div>` : C`<div class="cal-wait" style=${`--days: ${this.range}`} aria-hidden="true"></div>`}
      </section>

      ${c ? C`<section class="pair">
              <span class="cap">${N(t, "with_partner")}</span>
              <div class="l"><span>${c.name}</span>${_(c)}</div>
              <div class="l"><span>${e.name}</span>${_(e)}</div>
              ${ne ? C`<p>${ne}</p>` : E}
            </section>` : E}

      ${y ? C`<p class="fc muted"><ha-icon icon=${e.manual ? "mdi:plus-circle-outline" : "mdi:power-plug-outline"}></ha-icon><span>${N(t, e.manual ? "manual_note" : "mains_note")}</span></p>${se === null ? E : C`<p class="fc"><ha-icon icon="mdi:battery-outline"></ha-icon><span>${N(t, "battery")}: ${se}</span></p>`}` : n.chemistry === "none" ? C`<p class="fc muted"><ha-icon icon="mdi:power-plug-outline"></ha-icon><span>${N(t, "no_battery_note")}</span></p>` : C`<section class="stats">
        <div>
          <span>${N(t, "battery")}</span>
          <b class=${n.trusted ? "" : "faint"}>${i}</b>
          ${n.trusted ? E : C`<small>${N(t, "stat_rechargeable")}</small>`}
        </div>
        <div><span>${N(t, "battery_type")}</span><b>${a}</b></div>
        <div><span>${N(t, "stat_changed")}</span><b>${l === void 0 ? N(t, "unknown") : Qt(t, l, this.now, o)}</b></div>
      </section>
      ${ie ? C`<p class=${n.forecast ? "fc" : "fc muted"}><ha-icon icon=${n.forecast ? "mdi:battery-clock-outline" : "mdi:battery-unknown"}></ha-icon><span>${ie}</span></p>` : E}`}

      ${this.renderSuggestions(e)}

      <div class="list quick">
        ${$t(e) || this.readonly || y ? E : C`<button class="row action" type="button" @click=${() => this.fire("replaced", { id: e.id })}>
                <span class="label">${N(t, "replaced_now")}</span>
              </button>`}
        ${this.readonly || y ? E : C`<button class="row action" type="button" @click=${() => this.fire("batch-open", {
			mode: "replaced",
			ids: [e.id]
		})}>
                <span class="label">${N(t, "replaced_earlier")}</span>
              </button>`}
        ${this.switchRow(N(t, "important"), N(t, "important_hint"), e.critical, (t) => this.change({ critical: an(e, t) }), e.label === "important" ? N(t, "label_set", { label: "pulse_important" }) : void 0)}
      </div>

      <details class="more why">
        <summary>
          <span>${N(t, "why_title")}</span>
          <ha-icon icon="mdi:chevron-down"></ha-icon>
        </summary>
        <ol class="why-list">
          ${Hr(t, e).map((e) => C`<li>${e}</li>`)}
        </ol>
      </details>

      <details class="more" ?open=${this.settingsOpen} @toggle=${this.onSettingsToggle}>
        <summary>
          <span>${N(t, "device_settings")}</span>
          <ha-icon icon="mdi:chevron-down"></ha-icon>
        </summary>
        ${this.renderSettings(e)}
      </details>
    `;
	}
	renderSuggestions(e) {
		let t = this.language, n = this.readonly ? [] : ur(e);
		return n.length ? C`<section class="suggest">
      <span class="cap">${N(t, "partner")}</span>
      ${n.map((n) => C`<div class="sg">
          <span class="sg-t"><b>${N(t, "partner_suggest", { name: n.name })}</b><small>${N(t, "partner_suggest_why")}</small></span>
          <span class="sg-b">
            <button class="pbtn" type="button" @click=${() => this.fire("partner-dismiss", {
			id: e.id,
			partner: n.id
		})}>${N(t, "partner_dismiss")}</button>
            <button class="pbtn primary" type="button" @click=${() => this.change({ partner: n.id })}>${N(t, "partner_accept")}</button>
          </span>
        </div>`)}
    </section>` : E;
	}
	renderBatteryEntity(e) {
		let t = e.battery_choices ?? [];
		if (!e.manual || !t.length) return E;
		let n = this.language, r = [{
			value: "",
			label: N(n, "battery_entity_none")
		}, ...t.map((e) => ({
			value: e.entity_id,
			label: e.gone ? N(n, "battery_entity_gone", { name: e.name }) : e.name
		}))], i = Rt(n, e);
		return C`<section class="section">
      <h4 class="section-title">${N(n, "battery")}</h4>
      <div class="list">
        ${this.picker(N(n, "battery_entity"), e.battery_entity ?? "", r, (e) => this.change({ battery_entity: e || null }))}
        ${i === null ? E : C`<div class="row"><span class="label">${N(n, "battery")}</span><span class="value">${i}</span></div>`}
      </div>
      <p class="section-foot">${N(n, "battery_entity_hint")}</p>
    </section>`;
	}
	renderBatterySettings(e, t, n) {
		let r = this.language, i = e.battery;
		return C`<section class="section">
        <h4 class="section-title">${N(r, "battery")}</h4>
        <div class="list">
          ${i.chemistry === "builtin" || i.chemistry === "none" ? E : C`${this.picker(N(r, "battery_type"), i.type ?? "", t, (e) => this.change({ battery_type: e || null }))}
                ${this.picker(N(r, "battery_count"), String(i.count ?? 1), ji, (e) => this.change({ battery_count: Number(e) }))}`}
          ${this.picker(N(r, "chemistry"), i.chemistry ?? "", n, (e) => this.change({ chemistry: e || null }), i.trusted ? void 0 : N(r, "level_unreliable"))}
          ${i.voltage === null ? E : C`<div class="row"><span class="label">${N(r, "voltage")}</span><span class="value">${zt(r, i.voltage)}</span></div>`}
        </div>
      </section>

      <section class="section">
        <h4 class="section-title">${N(r, "replaced_history")}</h4>
        <div class="list">
          ${i.replaced.length ? [...i.replaced].reverse().slice(0, this.allChanges ? void 0 : 3).map((t) => this.readonly ? C`<div class="row"><span class="label">${It(r, t, this.timeZone)}</span><span class="value">${yt(r, t, this.now, this.timeZone)}</span></div>` : C`<button class="row" type="button" @click=${() => this.fire("change-open", {
			id: e.id,
			at: t
		})}>
                          <span class="label">${It(r, t, this.timeZone)}</span><span class="value">${yt(r, t, this.now, this.timeZone)}</span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
                        </button>`) : C`<div class="row"><span class="label muted">${N(r, "never_replaced")}</span></div>`}
          ${i.replaced.length > 3 && !this.allChanges ? C`<button class="row action" type="button" @click=${() => {
			this.allChanges = !0;
		}}>
                  <span class="label">${N(r, "changes_all", { count: i.replaced.length })}</span>
                </button>` : E}
        </div>
        ${i.replaced.length && !this.readonly ? C`<p class="section-foot">${N(r, "changes_hint")}</p>` : E}
      </section>`;
	}
	renderTimes(e, t) {
		if (!this.fetchTimes) return E;
		let n = this.language, r = t.dayStarts.slice(0, -1), i = this.timesDay;
		if (i === null) return C`<button class="times-open" type="button" aria-expanded="false" @click=${() => this.showTimes(e.id, r.at(-1) ?? null)}>
        <span>${N(n, "times_title")}</span><ha-icon icon="mdi:chevron-down"></ha-icon>
      </button>`;
		let a = r.indexOf(i), o = (t, i, a) => {
			let o = r[t];
			return C`<button class="step" type="button" aria-label=${N(n, a)} ?disabled=${o === void 0} @click=${() => {
				o !== void 0 && this.showTimes(e.id, o);
			}}><ha-icon .icon=${i}></ha-icon></button>`;
		}, s = new Intl.DateTimeFormat(n, {
			weekday: "short",
			day: "numeric",
			month: "short",
			...this.timeZone ? { timeZone: this.timeZone } : {}
		}).format(/* @__PURE__ */ new Date((i + 43200) * 1e3)), c = this.times;
		return C`<div class="times">
      <button class="times-open" type="button" aria-expanded="true" @click=${() => this.showTimes(e.id, null)}>
        <span>${N(n, "times_title")}</span><ha-icon icon="mdi:chevron-up"></ha-icon>
      </button>
      <div class="times-day">
        ${o(a - 1, "mdi:chevron-left", "times_prev")}
        <b aria-live="polite">${c ? N(n, "times_day", {
			day: s,
			count: c.times.length
		}) : s}</b>
        ${o(a + 1, "mdi:chevron-right", "times_next")}
      </div>
      ${this.timesError ? C`<p class="muted small">${N(n, "heartbeat_failed")}</p>` : c ? c.times.length ? C`<div class="times-list" tabindex="0" role="group" aria-label=${N(n, "times_title")}>${c.times.map((e) => C`<span>${U(n, e, e, this.timeZone, this.timeFormat)}</span>`)}</div>
                <p class="muted small">${N(n, "times_note", { minutes: Math.round(c.mergeSeconds / 60) })}</p>` : C`<p class="muted small">${N(n, "times_none")}</p>` : E}
    </div>`;
	}
	renderSettings(e) {
		let t = this.language, n = [{
			value: "",
			label: N(t, "type_unknown")
		}, ...this.batteryTypes.map((e) => ({
			value: e,
			label: e
		}))], r = e.battery.type;
		r && !n.some((e) => e.value === r) && n.push({
			value: r,
			label: r
		});
		let i = [{
			value: "",
			label: N(t, "chem_unknown")
		}, ...this.chemistries.map((e) => ({
			value: e,
			label: N(t, Mi[e] ?? "chem_unknown")
		}))], a = [{
			value: "",
			label: N(t, "partner_none")
		}, ...Vt(this.devices, e).map((e) => ({
			value: e.id,
			label: e.name
		}))];
		return e.partner && !a.some((t) => t.value === e.partner) && a.push({
			value: e.partner,
			label: e.partner_name ?? N(t, "partner_gone")
		}), C`<div class="settings">
      ${e.mains === !0 ? this.renderBatteryEntity(e) : this.renderBatterySettings(e, n, i)}
      <section class="section">
        <h4 class="section-title">${N(t, "partner")}</h4>
        <div class="list">
          ${this.picker(N(t, "partner"), e.partner ?? "", a, (e) => this.change({ partner: e || null }))}
        </div>
        <p class="section-foot">${N(t, "partner_hint")}</p>
      </section>

      <section class="section">
        <h4 class="section-title">${N(t, "monitoring")}</h4>
        <div class="list">
          ${this.switchRow(N(t, "ignore"), N(t, "ignore_hint"), e.ignored, (e) => this.change({ ignored: e }), e.label === "ignore" ? N(t, "label_set", { label: "pulse_ignore" }) : void 0)}
          ${e.manual ? E : this.switchRow(N(t, "cloud_switch"), N(t, "cloud_switch_hint"), e.cloud === !0, (t) => this.change({ cloud: t === (e.cloud_auto ?? !1) ? null : t }))}
          ${e.seasonal ? this.switchRow(N(t, "season_off"), N(t, "season_off_hint"), e.season_off !== null && e.season_off !== void 0, (t) => this.fire("season", {
			id: e.id,
			off: t
		})) : E}
          ${this.readonly ? e.power_switch ? C`<div class="row"><span class="label">${N(t, "power_switch")}</span><span class="value">${e.power_switch_name ?? e.power_switch}</span></div>` : E : C`<button class="row action" type="button" @click=${() => this.fire("power-switch-open", { id: e.id })}>
                  <span class="label">${N(t, "power_switch")}<small>${N(t, "power_switch_hint")}</small></span>
                  <span class="value">${e.power_switch ? e.power_switch_name ?? e.power_switch : N(t, "power_switch_none")}</span>
                  <ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
                </button>`}
          ${this.readonly ? E : C`<button class="row action" type="button" @click=${() => Re(`/config/devices/device/${e.id}`)}>
                  <span class="label">${N(t, "open_device")}</span>
                  <ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
                </button>`}
        </div>
      </section>
    </div>`;
	}
	render() {
		let e = this.device;
		return C`<pulse-sheet
      .open=${this.open && e !== null}
      .heading=${e?.name ?? ""}
      .language=${this.language}
      @closed=${() => this.fire("sheet-closed", {})}
    >
      ${e ? C`<div class="body">${this.renderBody(e)}</div>` : E}
    </pulse-sheet>`;
	}
	static {
		this.styles = [
			q,
			J,
			Y,
			o`
      .why-list {
        margin: 0;
        padding: 4px 16px 4px 32px;
        display: grid;
        gap: 8px;
        line-height: 1.45;
        color: var(--pu-muted);
      }
      .body {
        display: grid;
        gap: 24px;
        padding-bottom: 8px;
      }
      .hero {
        display: grid;
        gap: 6px;
      }
      .dname {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
        margin: 0;
        font-size: 14px;
        color: var(--pu-muted);
        --mdc-icon-size: 18px;
      }
      .dname ha-icon {
        flex: none;
      }
      .dname span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .dhl {
        margin: 2px 0 4px;
        font-family: var(--pu-display);
        font-size: clamp(32px, 9vw, var(--pu-fs-42));
        font-weight: 800;
        letter-spacing: -0.025em;
        line-height: 1.02;
        text-wrap: balance;
      }
      .dhl.t-muted {
        color: var(--pu-ink);
      }
      .dtx {
        margin: 0;
        font-size: var(--pu-fs-15);
        line-height: 1.45;
        text-wrap: pretty;
      }
      .buttons {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
      }
      .small {
        font-size: var(--pu-fs-13);
      }
      .snoozed {
        display: inline-flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--pu-sp-8);
      }
      .ro {
        display: flex;
        align-items: center;
        gap: var(--pu-sp-8);
        margin: 0;
        --mdc-icon-size: 16px;
      }
      .cal .hd {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: baseline;
        gap: 4px 12px;
        margin-bottom: 10px;
      }
      .range {
        display: inline-flex;
        margin: -12px 0;
      }
      .range button {
        min-height: var(--pu-hit);
        min-width: var(--pu-hit);
        padding: 0 8px;
        border: 0;
        font: inherit;
        font-size: var(--pu-fs-13);
        font-weight: 600;
        color: var(--pu-muted);
        background: transparent;
        cursor: pointer;
      }
      .range button[aria-pressed='true'] {
        color: var(--pu-ink);
        text-decoration: underline 2px;
        text-underline-offset: 6px;
      }
      .range button:focus-visible,
      .times-open:focus-visible,
      .times-list:focus-visible,
      .step:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: -2px;
        border-radius: 8px;
      }
      .times-open {
        display: flex;
        align-items: center;
        justify-content: space-between;
        width: 100%;
        min-height: var(--pu-hit);
        margin-top: 8px;
        padding: 0;
        border: 0;
        font: inherit;
        font-size: var(--pu-fs-15);
        color: var(--pu-ink);
        background: transparent;
        cursor: pointer;
        --mdc-icon-size: 20px;
      }
      .times-day {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: var(--pu-fs-15);
        text-align: center;
      }
      .step {
        flex: none;
        width: var(--pu-hit);
        height: var(--pu-hit);
        padding: 0;
        border: 0;
        color: var(--pu-ink);
        background: transparent;
        cursor: pointer;
      }
      .step:disabled {
        opacity: 0.3;
        cursor: default;
      }
      .times-list {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(68px, 1fr));
        gap: 6px 8px;
        max-height: 240px;
        overflow-y: auto;
        font-size: var(--pu-fs-13);
        font-variant-numeric: tabular-nums;
      }
      .times p {
        margin: 8px 0 0;
      }
      .legend {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 4px 12px;
        font-size: var(--pu-fs-11);
        color: var(--pu-faint);
      }
      .lg-gap {
        display: inline-flex;
        align-items: center;
        gap: 6px;
      }
      .lg-gap i {
        width: 18px;
        height: 10px;
        border-radius: 3px;
        background: repeating-linear-gradient(
          -45deg,
          color-mix(in srgb, var(--pu-ink) 22%, transparent) 0 1.5px,
          transparent 1.5px 5px
        );
      }
      .bar {
        display: grid;
        gap: 6px;
        margin-bottom: 16px;
      }
      /* As high as the calendar that is loading: nothing jumps when it arrives */
      .cal-wait {
        height: calc(var(--days) * 28px + 19px);
      }
      .cal-err {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px 12px;
        min-height: 64px;
        font-size: var(--pu-fs-15);
      }
      .chip-cloud {
        display: inline-flex;
        flex: none;
        align-items: center;
        gap: 4px;
        padding: 1px 8px;
        border-radius: var(--pu-r-full);
        background: var(--pu-fill);
        font-size: 12px;
        --mdc-icon-size: 14px;
      }
      /* Battery forecast below the battery figures */
      .fc {
        display: flex;
        align-items: flex-start;
        gap: 8px;
        margin: -12px 0 0;
        font-size: var(--pu-fs-15);
        line-height: 1.4;
        --mdc-icon-size: 18px;
      }
      .fc ha-icon {
        flex: none;
        margin-top: 1px;
        color: var(--pu-muted);
      }
      .fc.muted {
        font-size: var(--pu-fs-13);
      }
      .suggest {
        display: grid;
        gap: 8px;
        padding-top: 14px;
        border-top: 1px solid var(--pu-line);
      }
      .sg {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 8px 12px;
      }
      .sg-t {
        display: grid;
        min-width: 0;
      }
      .sg-t small {
        font-size: var(--pu-fs-13);
        color: var(--pu-muted);
      }
      .sg-b {
        display: flex;
        gap: 8px;
      }
      .quick {
        --pu-card: transparent;
      }
      .axis {
        display: grid;
        justify-items: center;
        white-space: nowrap;
        font-size: var(--pu-fs-11);
        color: var(--pu-faint);
      }
      /* Partner comparison: hairline instead of a surface, no grey tile in dark mode */
      .pair {
        display: grid;
        gap: 6px;
        padding: 14px 0 0;
        border-top: 1px solid var(--pu-line);
      }
      .pair .cap {
        margin-bottom: 4px;
      }
      .pair .l {
        display: grid;
        grid-template-columns: minmax(80px, 32%) minmax(0, 1fr);
        gap: 12px;
        align-items: center;
        font-size: var(--pu-fs-13);
        font-weight: 600;
        --rhythm-height: 22px;
      }
      .pair .l span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .pair p {
        margin: 6px 0 0;
        font-size: 14px;
        line-height: 1.4;
        color: var(--pu-muted);
        text-wrap: pretty;
      }
      .stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        border-top: 1px solid var(--pu-line);
      }
      .stats div {
        display: grid;
        align-content: start;
        min-width: 0;
        padding-top: 12px;
      }
      .stats div + div {
        padding-inline-start: 14px;
        border-inline-start: 1px solid var(--pu-line);
      }
      .stats span {
        font-size: 12px;
        color: var(--pu-muted);
      }
      .stats b {
        font-size: 20px;
        font-weight: 700;
        letter-spacing: -0.015em;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .stats small {
        font-size: var(--pu-fs-11);
        line-height: 1.3;
        color: var(--pu-faint);
      }
      .faint,
      .value.faint {
        opacity: 0.7;
      }

      /* Settings collapsed: one calm row; open: light lists without a surface */
      .more {
        border-top: 1px solid var(--pu-line);
        interpolate-size: allow-keywords;
      }
      /* Open and close smoothly where the browser can animate to auto height (elsewhere it simply jumps) */
      .more::details-content {
        block-size: 0;
        overflow: clip;
        transition:
          block-size 240ms cubic-bezier(0.2, 0.8, 0.2, 1),
          content-visibility 240ms allow-discrete;
      }
      .more[open]::details-content {
        block-size: auto;
      }
      @media (prefers-reduced-motion: reduce) {
        .more::details-content {
          transition: none;
        }
      }
      summary {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        min-height: max(48px, var(--pu-hit));
        list-style: none;
        cursor: pointer;
        font-size: 16px;
        font-weight: 600;
        -webkit-tap-highlight-color: transparent;
      }
      summary::-webkit-details-marker {
        display: none;
      }
      summary ha-icon {
        color: var(--pu-muted);
        transition: transform 0.2s;
      }
      .more[open] summary ha-icon {
        transform: rotate(180deg);
      }
      summary:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 4px;
        border-radius: 8px;
      }
      summary:focus:not(:focus-visible) {
        outline: none;
      }
      .settings {
        display: grid;
        gap: 20px;
        padding: 4px 0 8px;
        --pu-card: transparent;
      }
      .settings .list {
        border-color: var(--pu-line);
      }
      .row .label {
        text-wrap: pretty;
      }
    `
		];
	}
}), j("pulse-mark", class extends k {
	render() {
		return C`<svg viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <linearGradient id="pulse-mark-bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#1c1838" />
          <stop offset="1" stop-color="#0d0b1c" />
        </linearGradient>
        <linearGradient id="pulse-mark-line" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#b9b0ff" />
          <stop offset="1" stop-color="#6d5dfc" />
        </linearGradient>
      </defs>
      <rect width="100" height="100" rx="22" fill="url(#pulse-mark-bg)" />
      <path
        d="M16 55 H34 L42 34 L54 72 L62 46 L67 55 H84"
        fill="none"
        stroke="url(#pulse-mark-line)"
        stroke-width="8"
        stroke-linecap="round"
        stroke-linejoin="round"
      />
      <circle cx="84" cy="55" r="6" fill="#0d0b1c" stroke="#b9b0ff" stroke-width="4" />
    </svg>`;
	}
	static {
		this.styles = [q, o`
      :host {
        display: block;
        width: 64px;
        height: 64px;
      }
      svg {
        width: 100%;
        height: 100%;
        filter: drop-shadow(0 10px 24px rgba(109, 93, 252, 0.45));
      }
      /* Klein im Kopf: ohne Leuchten */
      :host([flat]) svg {
        filter: none;
      }
    `];
	}
});
// node_modules/lit-html/directive.js
var Z = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Ni = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Pi = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, { I: Fi } = Pe, Ii = (e) => e, Li = (e) => e.strings === void 0, Ri = () => document.createComment(""), zi = (e, t, n) => {
	let r = e._$AA.parentNode, i = t === void 0 ? e._$AB : t._$AA;
	if (n === void 0) n = new Fi(r.insertBefore(Ri(), i), r.insertBefore(Ri(), i), e, e.options);
	else {
		let t = n._$AB.nextSibling, a = n._$AM, o = a !== e;
		if (o) {
			let t;
			n._$AQ?.(e), n._$AM = e, n._$AP !== void 0 && (t = e._$AU) !== a._$AU && n._$AP(t);
		}
		if (t !== i || o) {
			let e = n._$AA;
			for (; e !== t;) {
				let t = Ii(e).nextSibling;
				Ii(r).insertBefore(e, i), e = t;
			}
		}
	}
	return n;
}, Q = (e, t, n = e) => (e._$AI(t, n), e), Bi = {}, Vi = (e, t = Bi) => e._$AH = t, Hi = (e) => e._$AH, Ui = (e) => {
	e._$AR(), e._$AA.remove();
}, Wi = (e, t, n) => {
	let r = /* @__PURE__ */ new Map();
	for (let i = t; i <= n; i++) r.set(e[i], i);
	return r;
}, $ = Ni(class extends Pi {
	constructor(e) {
		if (super(e), e.type !== Z.CHILD) throw Error("repeat() can only be used in text expressions");
	}
	dt(e, t, n) {
		let r;
		n === void 0 ? n = t : t !== void 0 && (r = t);
		let i = [], a = [], o = 0;
		for (let t of e) i[o] = r ? r(t, o) : o, a[o] = n(t, o), o++;
		return {
			values: a,
			keys: i
		};
	}
	render(e, t, n) {
		return this.dt(e, t, n).values;
	}
	update(e, [t, n, r]) {
		let i = Hi(e), { values: a, keys: o } = this.dt(t, n, r);
		if (!Array.isArray(i)) return this.ut = o, a;
		let s = this.ut ??= [], c = [], l, u, d = 0, f = i.length - 1, p = 0, m = a.length - 1;
		for (; d <= f && p <= m;) if (i[d] === null) d++;
		else if (i[f] === null) f--;
		else if (s[d] === o[p]) c[p] = Q(i[d], a[p]), d++, p++;
		else if (s[f] === o[m]) c[m] = Q(i[f], a[m]), f--, m--;
		else if (s[d] === o[m]) c[m] = Q(i[d], a[m]), zi(e, c[m + 1], i[d]), d++, m--;
		else if (s[f] === o[p]) c[p] = Q(i[f], a[p]), zi(e, i[d], i[f]), f--, p++;
		else if (l === void 0 && (l = Wi(o, p, m), u = Wi(s, d, f)), l.has(s[d])) {
			if (l.has(s[f])) {
				let t = u.get(o[p]), n = t === void 0 ? null : i[t];
				if (n === null) {
					let t = zi(e, i[d]);
					Q(t, a[p]), c[p] = t;
				} else c[p] = Q(n, a[p]), zi(e, i[d], n), i[t] = null;
				p++;
			} else Ui(i[f]), f--;
		} else Ui(i[d]), d++;
		for (; p <= m;) {
			let t = zi(e, c[m + 1]);
			Q(t, a[p]), c[p++] = t;
		}
		for (; d <= f;) {
			let e = i[d++];
			e !== null && Ui(e);
		}
		return this.ut = o, Vi(e, c), T;
	}
}), Gi = "", Ki = {
	type: "sort_type",
	maker: "facet_maker",
	model: "sort_model"
};
j("pulse-filter-sheet", class extends k {
	static {
		this.properties = {
			open: { type: Boolean },
			devices: { attribute: !1 },
			language: { type: String },
			filter: { attribute: !1 },
			facets: { attribute: !1 },
			dueIds: { attribute: !1 },
			count: { type: Number }
		};
	}
	constructor() {
		super(), this.open = !1, this.devices = [], this.language = "en", this.filter = null, this.facets = Xe, this.dueIds = [], this.count = 0;
	}
	fire(e, t = {}) {
		this.dispatchEvent(new CustomEvent(e, { detail: t }));
	}
	row(e, t, n, r) {
		return C`<div class="row">
      <span class="label">${e}</span>
      <pulse-picker
        searchable
        .language=${this.language}
        .label=${e}
        .value=${t}
        .options=${n}
        @change=${(e) => r(e.detail.value)}
      ></pulse-picker>
    </div>`;
	}
	renderRows() {
		let e = this.language, t = {
			value: Gi,
			label: N(e, "facet_any")
		}, n = Xt(this.devices, this.filter, this.dueIds);
		return C`<div class="list">
        ${this.row(N(e, "facet_status"), this.filter ?? Gi, [t, ...Ir(this.devices).map((t) => ({
			value: t,
			label: Yt(e, t)
		}))], (e) => this.fire("pick-filter", { filter: e }))}
        ${Ye.map((r) => this.row(N(e, Ki[r]), this.facets[r] ?? Gi, [t, ...lt(e, n, this.facets, r).map((e) => ({
			value: e.key,
			label: e.label,
			count: e.count
		}))], (e) => this.fire("pick-facet", {
			facet: r,
			key: e === Gi ? null : e
		})))}
      </div>
      <p class="section-foot">${N(e, "filter_hint")}</p>`;
	}
	render() {
		let e = this.language, t = this.filter !== null || Ye.some((e) => this.facets[e] !== null);
		return C`<pulse-sheet
      .open=${this.open}
      .heading=${N(e, "filter_title")}
      .language=${e}
      @closed=${() => this.fire("closed")}
    >
      ${this.open ? C`<div class="body">${this.renderRows()}</div>` : E}
      <button slot="footer" class="pbtn" type="button" ?disabled=${!t} @click=${() => this.fire("reset")}>
        ${N(e, "filter_reset_short")}
      </button>
      <button slot="footer" class="pbtn primary" type="button" @click=${() => this.fire("closed")}>
        ${this.count === 1 ? N(e, "filter_show_one") : N(e, "filter_show", { count: this.count })}
      </button>
    </pulse-sheet>`;
	}
	static {
		this.styles = [
			q,
			J,
			o`
      .body {
        display: grid;
        gap: 8px;
      }
      /* The value may take what the short label leaves (long model names) */
      .row .label {
        flex: 1 0 auto;
      }
      pulse-picker {
        flex: 0 1 auto;
        min-width: 0;
        max-width: none;
      }
      .pbtn[disabled] {
        opacity: 0.45;
        cursor: default;
      }
    `
		];
	}
});
// src/pulse-devices.ts
var qi = {
	name: "sort_name",
	status: "sort_status",
	type: "sort_type",
	model: "sort_model",
	area: "sort_area",
	battery: "sort_battery",
	last: "sort_last"
}, Ji = {
	area: "group_area",
	status: "group_status",
	type: "group_type",
	model: "group_model",
	none: "group_none"
}, Yi = "\0ignored", Xi = 4, Zi = (e) => e.key ?? e.area;
j("pulse-devices", class extends k {
	static {
		this.properties = {
			devices: { attribute: !1 },
			language: { type: String },
			now: { type: Number },
			start: { type: Number },
			days: { type: Number },
			dayStarts: { attribute: !1 },
			timeZone: { attribute: !1 },
			timeFormat: { attribute: !1 },
			bucketHours: { type: Number },
			noData: { attribute: !1 },
			groupBy: { type: String },
			sortBy: { type: String },
			filter: { attribute: !1 },
			dueIds: { attribute: !1 },
			readonly: { type: Boolean },
			query: { state: !0 },
			collapsed: { state: !0 },
			facets: { state: !0 },
			filterOpen: { state: !0 }
		};
	}
	constructor() {
		super(), this.beforeSearch = null, this.gapsOf = F(Gn), this.gaps = [], this.devices = [], this.language = "en", this.now = 0, this.start = 0, this.days = 7, this.dayStarts = [], this.timeZone = void 0, this.timeFormat = void 0, this.bucketHours = 2, this.noData = [], this.groupBy = "area", this.sortBy = "name", this.filter = null, this.dueIds = [], this.readonly = !1, this.query = "", this.collapsed = /* @__PURE__ */ new Set(), this.facets = Xe, this.filterOpen = !1;
	}
	willUpdate(e) {
		(e.has("devices") && !e.get("devices")?.length || e.has("groupBy") || e.has("filter") || e.has("facets")) && (this.beforeSearch = null, this.collapsed = this.query.trim() ? /* @__PURE__ */ new Set() : this.startCollapsed());
	}
	startCollapsed() {
		let e = this.groupsOf(this.found());
		return new Set(e.length > 12 && this.manyGroups() ? e.map(Zi) : []);
	}
	manyGroups() {
		return this.groupBy === "type" || this.groupBy === "model";
	}
	setQuery(e) {
		let t = this.query.trim();
		this.query = e, e.trim() && !t ? (this.beforeSearch = this.collapsed, this.collapsed = /* @__PURE__ */ new Set()) : !e.trim() && t && (this.collapsed = this.beforeSearch ?? this.startCollapsed(), this.beforeSearch = null);
	}
	setFacet(e, t) {
		this.facets = {
			...this.facets,
			[e]: t
		};
	}
	resetFilters() {
		this.facets = Xe, this.filter && this.fire("filter-clear", {});
	}
	found() {
		return ft(ct(Xt(this.devices, this.filter, this.dueIds), this.facets), this.query);
	}
	groupsOf(e) {
		let t = this.language, n = (e) => Fr(e, this.sortBy), r = Wt(e.filter((e) => !e.ignored), this.groupBy, t, N(t, "no_area")).map((e) => ({
			...e,
			devices: n(e.devices)
		})), i = e.filter((e) => e.ignored);
		return i.length && r.push({
			area: N(t, "ignored"),
			key: Yi,
			devices: n(i)
		}), r;
	}
	fire(e, t) {
		this.dispatchEvent(new CustomEvent(e, {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	toggle(e) {
		let t = new Set(this.collapsed);
		t.has(e) ? t.delete(e) : t.add(e), this.collapsed = t;
	}
	setGroup(e) {
		let t = Ht.find((t) => t === e);
		t && (this.groupBy = t, this.fire("group-change", { group: t }));
	}
	setSort(e) {
		let t = Pr.find((t) => t === e);
		t && (this.sortBy = t, this.fire("sort-change", { sort: t }));
	}
	setFilter(e) {
		if (!e) {
			this.fire("filter-clear", {});
			return;
		}
		let t = Ir(this.devices).find((t) => t === e);
		t && this.fire("filter-change", { filter: t });
	}
	onMenu(e, t) {
		let n = M(t);
		n === "details" ? this.fire("open", { id: e.id }) : n === "replaced" ? this.fire("replaced", { id: e.id }) : tn(n) ? this.fire("later", {
			id: e.id,
			choice: n
		}) : n === "important" ? this.fire("device-change", {
			id: e.id,
			changes: { critical: an(e, !e.critical) }
		}) : n === "ignore" && this.fire("device-change", {
			id: e.id,
			changes: { ignored: !e.ignored }
		});
	}
	listedBy(e) {
		return this.groupBy === e || this.sortBy === e || this.facets[e] !== null;
	}
	showsWhy() {
		return this.listedBy("type") || this.listedBy("model");
	}
	about(e) {
		return [
			this.groupBy === "area" ? null : e.area,
			this.listedBy("type") ? ut(this.language, e) : null,
			this.groupBy !== "model" && this.listedBy("model") ? e.model : null
		].filter(Boolean).join(" · ");
	}
	emptyText() {
		let e = this.language;
		return this.devices.length ? this.query.trim() ? N(e, "no_results", { query: this.query }) : N(e, "filter_empty") : N(e, "no_devices");
	}
	renderRow(e) {
		let t = this.language, n = jn(t, e, this.now), r = pn(t, e, this.now, this.timeZone, this.timeFormat), i = e.ignored ? "ok" : R(e), a = this.about(e), o = this.readonly ? E : C`<span class="menu"><ha-dropdown placement="bottom-end" @wa-select=${(t) => this.onMenu(e, t)}>
          <ha-icon-button slot="trigger" .label=${N(t, "more_for", { name: e.name })}>
            <ha-icon icon="mdi:dots-vertical"></ha-icon>
          </ha-icon-button>
          <ha-dropdown-item value="details"><ha-icon slot="icon" icon="mdi:information-outline"></ha-icon>${N(t, "details")}</ha-dropdown-item>
          ${e.mains ? E : C`<ha-dropdown-item value="replaced"><ha-icon slot="icon" icon="mdi:battery-sync-outline"></ha-icon>${N(t, "replaced")}</ha-dropdown-item>`}
          ${$t(e) ? en.map((e) => C`<ha-dropdown-item value=${e.value}><ha-icon slot="icon" icon="mdi:bell-sleep-outline"></ha-icon>${N(t, e.value)}</ha-dropdown-item>`) : E}
          ${e.ignored || e.label ? E : C`<ha-dropdown-item value="important"><ha-icon slot="icon" icon=${e.critical ? "mdi:star-off-outline" : "mdi:star-outline"}></ha-icon>${N(t, e.critical ? "unmark_important" : "mark_important")}</ha-dropdown-item>`}
          ${e.label === "ignore" ? E : C`<ha-dropdown-item value="ignore">
            <ha-icon slot="icon" icon=${e.ignored ? "mdi:eye-outline" : "mdi:eye-off-outline"}></ha-icon>${N(t, e.ignored ? "resume" : "ignore_action")}
          </ha-dropdown-item>`}
        </ha-dropdown></span>`;
		return C`<div class="mrow">
      <button class="main rowgrid" type="button" @click=${() => this.fire("open", { id: e.id })}>
        <span class="nm">
          <ha-icon class=${`t-${i}`} .icon=${e.icon}></ha-icon>
          <span class="who">
            <span class="title"><b>${e.name}</b>${e.critical && !e.ignored ? C`<span class="star" role="img" aria-label=${N(t, "important_badge")} title=${N(t, "important_badge")}><ha-icon icon="mdi:star"></ha-icon></span>` : E}</span>
            ${a ? C`<span class=${this.showsWhy() ? "room why" : "room"}>${a}</span>` : E}
          </span>
        </span>
        <pulse-rhythm
          .buckets=${e.strip}
          tone=${R(e)}
          ?learning=${e.status === "learning" && !e.ignored}
          .reached=${dn(e)}
          .gaps=${this.gaps}
          .days=${Math.max(1, this.dayStarts.length - 1)}
          .silentFrom=${Qn(e, this.dayStarts)}
          .flag=${An(t, e, this.now)}
        ></pulse-rhythm>
        <span class="st">
          ${n ? C`<b class=${`t-${n.tone}`}>${n.text}</b><span class="sep"> · </span>` : E}<span class="num time">${r}</span>
        </span>
      </button>
      ${o}
    </div>`;
	}
	render() {
		let e = this.language, t = this.found(), n = this.groupBy === "area", r = this.groupsOf(t);
		this.gaps = this.gapsOf(this.noData, this.dayStarts);
		let i = jt(e, this.dayStarts, this.timeZone);
		return C`<div class=${[
			"monitor",
			n ? "by-area" : "",
			this.readonly ? "readonly" : ""
		].join(" ")}>
      <div class="toolbar">
        <label class="search">
          <ha-icon icon="mdi:magnify"></ha-icon>
          <input
            id="search"
            type="search"
            aria-label=${N(e, "search_label")}
            .value=${this.query}
            placeholder=${this.devices.length === 1 ? N(e, "search_one") : N(e, "search", { count: this.devices.length })}
            @input=${(e) => {
			this.setQuery(Be(e));
		}}
          />
        </label>
        <ha-dropdown placement="bottom-end" @wa-select=${(e) => this.setGroup(M(e) ?? "")}>
          <button slot="trigger" class="chip" type="button">
            ${N(e, "group_by", { what: N(e, Ji[this.groupBy]) })}
            <ha-icon icon="mdi:menu-down"></ha-icon>
          </button>
          ${Ht.map((t) => C`<ha-dropdown-item value=${t}>
              <ha-icon slot="icon" class=${t === this.groupBy ? "check" : "check hidden"} icon="mdi:check"></ha-icon>
              ${N(e, Ji[t])}
            </ha-dropdown-item>`)}
        </ha-dropdown>
        <button class="chip" type="button" aria-haspopup="dialog" @click=${() => {
			this.filterOpen = !0;
		}}>
          <ha-icon icon="mdi:filter-variant"></ha-icon>
          ${N(e, "filter_menu")}
        </button>
        <ha-dropdown placement="bottom-end" @wa-select=${(e) => this.setSort(M(e) ?? "")}>
          <button slot="trigger" class="chip" type="button">
            ${N(e, "sort_by", { what: N(e, qi[this.sortBy]) })}
            <ha-icon icon="mdi:menu-down"></ha-icon>
          </button>
          ${Pr.map((t) => C`<ha-dropdown-item value=${t}>
              <ha-icon slot="icon" class=${t === this.sortBy ? "check" : "check hidden"} icon="mdi:check"></ha-icon>
              ${N(e, qi[t])}
            </ha-dropdown-item>`)}
        </ha-dropdown>
        ${this.readonly ? E : C`<ha-dropdown placement="bottom-end" @wa-select=${(e) => {
			let t = M(e);
			(t === "replaced" || t === "battery" || t === "flags") && this.fire("batch-open", {
				mode: t,
				ids: []
			});
		}}>
                <button slot="trigger" class="chip" type="button">
                  ${N(e, "batch_menu")}
                  <ha-icon icon="mdi:menu-down"></ha-icon>
                </button>
                <ha-dropdown-item value="replaced"><ha-icon slot="icon" icon="mdi:battery-sync-outline"></ha-icon>${N(e, "batch_menu_replaced")}</ha-dropdown-item>
                <ha-dropdown-item value="battery"><ha-icon slot="icon" icon="mdi:battery-plus-outline"></ha-icon>${N(e, "batch_menu_battery")}</ha-dropdown-item>
                <ha-dropdown-item value="flags"><ha-icon slot="icon" icon="mdi:star-check-outline"></ha-icon>${N(e, "batch_menu_flags")}</ha-dropdown-item>
              </ha-dropdown>`}
      </div>
      ${this.renderActive(t, r)}
      <div class="axis" aria-hidden="true">
        <span>${t.length === 1 ? N(e, "monitor_head_one") : N(e, "monitor_head", { count: t.length })}</span>
        <div class="days mono" style=${`grid-template-columns: ${Mt(this.dayStarts)}`}>${i.map((e) => C`<span>${e.replace(".", "")}</span>`)}</div>
        <span class="right">${N(e, "col_last")}</span>
      </div>
      ${t.length ? $(r, Zi, (e) => {
			let t = Zi(e), n = this.collapsed.has(t);
			return C`${e.area ? C`<button class="group" type="button" aria-expanded=${n ? "false" : "true"} @click=${() => this.toggle(t)}>
              <ha-icon icon=${n ? "mdi:chevron-right" : "mdi:chevron-down"}></ha-icon>
              <span class="gname">${e.area}</span><span class="count">${e.devices.length}</span>
            </button>` : E}${n ? E : $(e.devices, (e) => e.id, (e) => this.renderRow(e))}`;
		}) : C`<p class="empty muted">${this.emptyText()}</p>`}
    </div>
    <pulse-filter-sheet
      .open=${this.filterOpen}
      .devices=${this.devices}
      .language=${e}
      .filter=${this.filter}
      .facets=${this.facets}
      .dueIds=${this.dueIds}
      .count=${t.length}
      @pick-filter=${(e) => this.setFilter(e.detail.filter)}
      @pick-facet=${(e) => this.setFacet(e.detail.facet, e.detail.key)}
      @reset=${() => this.resetFilters()}
      @closed=${() => {
			this.filterOpen = !1;
		}}
    ></pulse-filter-sheet>`;
	}
	renderActive(e, t) {
		let n = this.language, r = [];
		this.filter && r.push({
			name: Yt(n, this.filter),
			clear: () => this.fire("filter-clear", {})
		});
		for (let e of Ye) {
			let t = this.facets[e];
			t !== null && r.push({
				name: at(n, e, t),
				clear: () => this.setFacet(e, null)
			});
		}
		let i = r.length > 0 || this.query.trim() !== "", a = t.every((e) => this.collapsed.has(Zi(e)));
		return C`<div class="active">
      <span class="left num" role="status">${i ? N(n, "filter_count", {
			count: e.length,
			total: this.devices.length
		}) : E}</span>
      ${r.map((e) => {
			let t = N(n, "filter_label", { what: e.name });
			return C`<button class="chip filter" type="button" @click=${e.clear} aria-label=${`${t}, ${N(n, "filter_clear")}`}>
          <span>${t}</span><ha-icon icon="mdi:close"></ha-icon>
        </button>`;
		})}
      ${r.length > 1 ? C`<button class="plain" type="button" @click=${() => this.resetFilters()}>${N(n, "filter_reset")}</button>` : E}
      ${t.length >= Xi ? C`<button class="plain all" type="button" @click=${() => {
			this.collapsed = new Set(a ? [] : t.map(Zi));
		}}>${N(n, a ? "expand_all" : "collapse_all")}</button>` : E}
    </div>`;
	}
	static {
		this.styles = [
			q,
			J,
			Y,
			Qr,
			o`
      :host {
        display: block;
        container-type: inline-size;
      }
      .monitor {
        border-top: 1px solid var(--pu-line);
      }
      .toolbar {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        padding: 16px 0 6px;
      }
      .search {
        flex: 1 1 240px;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 8px;
        height: max(40px, var(--pu-hit));
        padding: 0 14px;
        box-sizing: border-box;
        border-radius: 12px;
        border: 1px solid transparent;
        background: var(--pu-fill);
        color: var(--pu-muted);
      }
      .search:focus-within {
        border-color: var(--pu-accent);
        box-shadow: 0 0 0 1px var(--pu-accent);
      }
      .search input {
        flex: 1;
        min-width: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        height: max(40px, var(--pu-hit));
        padding: 0 10px 0 16px;
        box-sizing: border-box;
        border: 1px solid var(--pu-line);
        border-radius: 99px;
        background: none;
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-13);
        white-space: nowrap;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .chip:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }
      /* Result count, active filters, collapse all: only as high as what it holds */
      .active {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 4px 12px;
        padding-top: 4px;
        font-size: var(--pu-fs-13);
      }
      .left {
        color: var(--pu-muted);
      }
      .left:empty {
        display: none;
      }
      .plain {
        min-height: var(--pu-hit);
        padding: 0 4px;
        border: 0;
        background: none;
        color: var(--pu-accent);
        font: inherit;
        font-weight: 600;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .plain.all {
        margin-inline-start: auto;
      }
      .plain:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
        border-radius: var(--pu-r-8);
      }
      .chip.filter {
        height: var(--pu-hit);
        min-width: 0;
        max-width: 100%;
        border-color: transparent;
        color: var(--pu-accent);
        background: color-mix(in srgb, var(--pu-accent) 12%, transparent);
        font-weight: 600;
        --mdc-icon-size: 18px;
      }
      .chip.filter span {
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .chip.filter ha-icon {
        flex: none;
      }
      .check {
        color: var(--pu-accent);
      }
      .check.hidden {
        visibility: hidden;
      }

      /* Row template from styles.ts (monitor): name | bar | status · time, plus ⋮ */
      .axis {
        margin-right: 48px;
      }
      .monitor.readonly .axis {
        margin-right: 0;
      }
      .mrow {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 48px;
        align-items: center;
        border-bottom: 1px solid var(--pu-line);
      }
      .monitor.readonly .mrow {
        grid-template-columns: minmax(0, 1fr);
      }
      .main {
        min-height: max(48px, var(--pu-hit));
        padding: 0;
        border: 0;
        background: none;
        color: var(--pu-ink);
        font: inherit;
        text-align: start;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      @media (hover: hover) {
        .mrow:hover {
          background: color-mix(in srgb, var(--pu-ink) 3%, transparent);
        }
        .group:hover {
          background: color-mix(in srgb, var(--pu-ink) 8%, transparent);
        }
      }
      .mrow:active {
        background: color-mix(in srgb, var(--pu-ink) 6%, transparent);
      }
      .main:focus-visible,
      .group:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 3px;
        border-radius: var(--pu-r-8);
      }
      /* Group heading: a bar of its own with space (like the rooms in the overview) */
      .group {
        display: flex;
        align-items: center;
        gap: var(--pu-sp-8);
        width: 100%;
        min-height: max(40px, var(--pu-hit));
        margin-top: var(--pu-sp-16);
        padding: 0 var(--pu-sp-12);
        border: 0;
        border-radius: var(--pu-r-8);
        background: color-mix(in srgb, var(--pu-ink) 5%, transparent);
        color: var(--pu-ink);
        font: inherit;
        font-size: var(--pu-fs-15);
        font-weight: 700;
        text-align: start;
        cursor: pointer;
        --mdc-icon-size: 18px;
      }
      /* Collapsed ones close together: with many models the list is an index */
      .group[aria-expanded='false'] + .group {
        margin-top: var(--pu-sp-4);
      }
      .group ha-icon {
        color: var(--pu-muted);
      }
      .group > * {
        flex: none;
      }
      .group .gname {
        flex: 0 1 auto;
        min-width: 0;
        overflow-wrap: anywhere;
      }
      .group .count {
        padding: 0 8px;
        border-radius: 99px;
        background: color-mix(in srgb, var(--pu-ink) 8%, transparent);
        color: var(--pu-muted);
        font-size: 12px;
        font-weight: 600;
        line-height: 20px;
      }
      .empty {
        margin: 0;
        padding: var(--pu-sp-32) 20px;
        text-align: center;
      }
      .menu {
        display: flex;
        justify-content: center;
      }
      /* On a tablet the area gives way to the name, but not what the list is ordered by */
      @container (max-width: 860px) {
        .who:has(.why) {
          flex-direction: column;
          align-items: flex-start;
          gap: 2px;
        }
        .room.why {
          display: -webkit-box;
          margin-left: 0;
          text-align: start;
        }
      }
      /* Phone: name + status on top (⋮ next to it), the bar below over the full width */
      @container (max-width: 600px) {
        .axis {
          margin-right: 0;
        }
        .toolbar {
          padding-top: var(--pu-sp-12);
        }
        /* Search, then two rows of buttons at most */
        .toolbar {
          gap: 8px;
        }
        .chip {
          padding: 0 8px 0 14px;
        }
        .search {
          flex-basis: 100%;
        }
        .mrow {
          grid-template-columns: minmax(0, 1fr) 44px;
          align-items: start;
        }
        .main.rowgrid {
          padding: var(--pu-sp-12) 0 18px;
        }
        .menu {
          margin-top: 4px;
        }
      }
    `
		];
	}
});
// src/pulse-dayband.ts
var Qi = (e) => `${(e / 24 * 100).toFixed(2)}%`;
j("pulse-dayband", class extends k {
	static {
		this.properties = {
			settings: { attribute: !1 },
			language: { type: String },
			now: { type: Number },
			recipients: { type: String },
			timeZone: { attribute: !1 }
		};
	}
	constructor() {
		super(), this.language = "en", this.now = 0, this.recipients = "", this.timeZone = void 0;
	}
	render() {
		let e = this.language, t = this.settings, n = Ot(this.now, this.timeZone), r = Nn(t.summary_time), i = t.quiet.enabled ? Pn(t.quiet.start, t.quiet.end) : [], a = tr(e, t);
		return C`<div class="top">
        <span class="cap">${N(e, "day_title")}</span>
        <span class="to">${this.recipients}</span>
      </div>
      <p class="line">${a}</p>
      <div class="band" role="img" aria-label=${`${N(e, "day_title")}: ${a}`}>
        <div class="track" aria-hidden="true">
          ${i.map(([e, t]) => C`<span class="quiet" style=${`left: ${Qi(e)}; width: ${Qi(t - e)}`}></span>`)}
          <span class="nowline" style=${`left: ${Qi(n)}`}></span>
          <span class="dot" style=${`left: ${Qi(r)}`}></span>
        </div>
        <div class="hours mono" aria-hidden="true">
          ${[
			0,
			6,
			12,
			18,
			24
		].map((t) => C`<span>${N(e, "hour_label", { h: t })}</span>`)}
        </div>
      </div>`;
	}
	static {
		this.styles = [
			q,
			Y,
			o`
      /* Haarlinie oben wie beim Monitor statt Rahmen und Fläche */
      :host {
        display: block;
        padding: var(--pu-sp-16) 0 0;
        border-top: 1px solid var(--pu-line);
        box-sizing: border-box;
        min-width: 0;
      }
      .top {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: var(--pu-sp-12);
      }
      .to {
        font-size: var(--pu-fs-13);
        color: var(--pu-muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .line {
        margin: var(--pu-sp-4) 0 0;
        font-size: var(--pu-fs-13);
        color: var(--pu-ink);
        font-variant-numeric: tabular-nums;
      }
      .band {
        position: relative;
        margin-top: var(--pu-sp-12);
      }
      .track {
        position: relative;
        height: 14px;
        border-radius: 7px;
        background: var(--pu-track);
      }
      .quiet {
        position: absolute;
        top: 0;
        bottom: 0;
        border-radius: 7px;
        background: color-mix(in srgb, var(--pu-accent) 16%, transparent);
      }
      /* „jetzt“: feiner Strich über dem Punkt */
      .nowline {
        position: absolute;
        z-index: 1;
        top: -5px;
        bottom: -5px;
        width: 2px;
        margin-left: -1px;
        background: var(--pu-muted);
        border-radius: 1px;
      }
      .dot {
        position: absolute;
        top: 50%;
        width: 14px;
        height: 14px;
        margin: -10px 0 0 -10px;
        border-radius: 50%;
        background: var(--pu-accent);
        border: 3px solid var(--primary-background-color, #fff);
      }
      .hours {
        display: flex;
        justify-content: space-between;
        margin-top: var(--pu-sp-8);
        font-size: var(--pu-fs-11);
        color: var(--pu-faint);
      }
    `
		];
	}
});
// src/pulse-overview.ts
var $i = "pulse.closedRooms";
function ea() {
	try {
		let e = JSON.parse(window.localStorage.getItem($i) ?? "[]");
		return new Set(Array.isArray(e) ? e.filter((e) => typeof e == "string") : []);
	} catch {
		return /* @__PURE__ */ new Set();
	}
}
var ta = "\0snoozed-open";
function na(e) {
	try {
		window.localStorage.setItem($i, JSON.stringify([...e]));
	} catch {}
}
j("pulse-overview", class extends k {
	static {
		this.properties = {
			snapshot: { attribute: !1 },
			language: { type: String },
			now: { type: Number },
			recipients: { type: String },
			timeZone: { attribute: !1 },
			timeFormat: { attribute: !1 },
			dayStarts: { attribute: !1 },
			noData: { attribute: !1 },
			readonly: { type: Boolean },
			closed: { state: !0 }
		};
	}
	constructor() {
		super(), this.gapsOf = F(Gn), this.gaps = [], this.language = "en", this.now = 0, this.recipients = "", this.timeZone = void 0, this.timeFormat = void 0, this.dayStarts = [], this.noData = [], this.readonly = !1, this.closed = ea();
	}
	fire(e, t = {}) {
		this.dispatchEvent(new CustomEvent(e, {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	show(e) {
		this.fire("show-devices", { filter: e });
	}
	toggleRoom(e) {
		let t = new Set(this.closed);
		t.has(e) ? t.delete(e) : t.add(e), this.closed = t, na(t);
	}
	renderRow(e, t = !0) {
		let n = this.language, r = jn(n, e, this.now), i = pn(n, e, this.now, this.timeZone, this.timeFormat);
		return C`<button class="mrow rowgrid" type="button" @click=${() => this.fire("open", { id: e.id })}>
      <span class="nm">
        <ha-icon class=${`t-${e.ignored ? "ok" : R(e)}`} .icon=${e.icon}></ha-icon>
        <span class="who">
          <span class="title"><b>${e.name}</b>${e.critical && !e.ignored ? C`<span class="star" role="img" aria-label=${N(n, "important_badge")} title=${N(n, "important_badge")}><ha-icon icon="mdi:star"></ha-icon></span>` : E}</span>
          ${t && e.area ? C`<span class="room">${e.area}</span>` : E}
        </span>
      </span>
      <pulse-rhythm
        .buckets=${e.strip}
        tone=${R(e)}
        ?learning=${e.status === "learning" && !e.ignored}
        .reached=${dn(e)}
        .gaps=${this.gaps}
        .days=${Math.max(1, this.dayStarts.length - 1)}
        .silentFrom=${Qn(e, this.dayStarts)}
        .flag=${An(n, e, this.now)}
      ></pulse-rhythm>
      <span class="st">
        ${r ? C`<b class=${`t-${r.tone}`}>${r.text}</b><span class="sep"> · </span>` : E}<span class="num time">${i}</span>
      </span>
    </button>`;
	}
	renderSection(e, t) {
		let n = this.language;
		if (e === "snoozed") {
			let r = this.closed.has(ta);
			return C`<button class="grp grp-toggle" type="button" aria-expanded=${r ? "true" : "false"} @click=${() => this.toggleRoom(ta)}>
          <ha-icon icon=${r ? "mdi:chevron-down" : "mdi:chevron-right"}></ha-icon>
          <span>${N(n, Dn(e))}</span><span class="count">${t.length}</span>
        </button>
        ${r ? $(t, (e) => e.id, (e) => this.renderRow(e)) : E}`;
		}
		let r = C`<div class="grp">
      <span>${N(n, Dn(e))}</span><span class="count">${t.length}</span>
    </div>`;
		return e !== "rhythm" || t.length < 12 ? C`${r}${$(t, (e) => e.id, (e) => this.renderRow(e))}` : C`${r}${$(vt(t, N(n, "no_area")), (e) => e.area, (e) => {
			let t = this.closed.has(e.area);
			return C`<button class="room-head" type="button" aria-expanded=${t ? "false" : "true"} @click=${() => this.toggleRoom(e.area)}>
          <ha-icon icon=${t ? "mdi:chevron-right" : "mdi:chevron-down"}></ha-icon>
          <span>${e.area}</span><span class="count">${e.devices.length}</span>
        </button>
        ${t ? E : $(e.devices, (e) => e.id, (e) => this.renderRow(e, !1))}`;
		})}`;
	}
	renderZigbee() {
		let e = this.language, t = this.snapshot.z2m, n = C`<span class="cap">${N(e, "welcome_zigbee_title")}</span>`;
		if (!t.present) return E;
		if (t.last_seen && t.availability) return C`<div class="fact zig">${n}<b class="t-ok on"><ha-icon icon="mdi:check-circle"></ha-icon>${N(e, "zigbee_active")}</b><span class="sub">${N(e, "zigbee_devices")}: ${t.devices}</span></div>`;
		let r = t.requested_at !== null && this.now - t.requested_at < 120;
		return this.readonly ? C`<div class="fact zig">${n}<b>${r ? N(e, "zigbee_requested") : N(e, "off")}</b><span class="sub">${N(e, "zigbee_hint")}</span></div>` : C`<div
      class="fact zig tappable"
      role="switch"
      aria-checked="false"
      tabindex="0"
      @click=${() => this.fire("enable-z2m")}
      @keydown=${(e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.fire("enable-z2m"));
		}}
    >
      ${n}
      <span class="line">
        <b>${r ? N(e, "zigbee_requested") : N(e, "off")}</b>
        ${r ? E : C`<ha-switch tabindex="-1" aria-hidden="true"></ha-switch>`}
      </span>
      <span class="sub">${N(e, "zigbee_hint")}</span>
    </div>`;
	}
	renderBattery() {
		let e = this.language, t = this.snapshot, n = t.summary.due_batteries, r = on(e, t.summary.low_batteries ?? []), i = t.summary.low_batteries ?? [], a = n === void 0 ? t.summary.next_battery ?? "" : sr(e, n.filter((e) => !i.includes(e.name))), o = r.tone === "ok" && n?.length ? N(e, n.length === 1 ? "battery_due_one" : "battery_due_many", { count: n.length }) : r.label, s = Jt(t.devices, (n ?? []).map((e) => e.id)), c = C`<span class="cap">${N(e, "batteries")}</span>
      <b class=${r.tone === "warn" ? "t-warn" : ""}>${o}</b>
      ${r.value ? C`<span class="sub">${r.value}</span>` : E}
      <span class="sub">${a || (r.value ? "" : N(e, "nothing_due"))}</span>`;
		return s.length ? C`<button class="fact tappable" type="button" @click=${() => {
			let [e] = s;
			s.length === 1 && e ? this.fire("open", { id: e.id }) : this.show("battery");
		}}>${c}</button>` : C`<div class="fact">${c}</div>`;
	}
	renderStock() {
		let e = this.language, t = this.snapshot.stock ?? [];
		if (!t.length) return E;
		let n = Nr(t), r = n.key === "stock_buy" ? n.buy : n.key === "stock_ok" ? N(e, "stock_spare", { count: n.spare }) : this.readonly ? "" : N(e, "stock_tap"), i = C`<span class="cap">${N(e, "stock")}</span>
      <b class=${n.key === "stock_buy" ? "t-warn" : ""}>${N(e, n.key)}</b>
      <span class="sub">${r}</span>`;
		return this.readonly ? C`<div class="fact">${i}</div>` : C`<button class="fact tappable" type="button" @click=${() => this.fire("stock-open")}>${i}</button>`;
	}
	renderFacts() {
		let e = this.language, t = this.snapshot, n = Kt(t.devices), r = t.devices.filter((e) => e.ignored).length;
		return C`<section class="facts">
      ${this.renderBattery()}
      ${this.renderStock()}
      ${n ? C`<button class="fact tappable" type="button" @click=${() => this.fire("open", { id: n.device.id })}>
              <span class="cap">${N(e, "last_change")}</span>
              <b>${Qt(e, n.at, this.now, this.timeZone)}</b>
              <span class="sub">${n.device.name}</span>
            </button>` : C`<div class="fact"><span class="cap">${N(e, "last_change")}</span><b>${N(e, "unknown")}</b><span class="sub">${N(e, "never_replaced")}</span></div>`}
      ${this.renderZigbee()}
      ${r ? C`<button class="fact tappable" type="button" @click=${() => this.show("ignored")}>
              <span class="cap">${N(e, "ignored")}</span>
              <b>${N(e, "ignored_count", { count: r })}</b>
              <span class="sub">${N(e, "show_list")}</span>
            </button>` : E}
    </section>`;
	}
	render() {
		let e = this.language, t = this.snapshot, n = Sn(e, t.devices), r = lr(e, t.summary.cloud_outages), i = Br(t.devices), a = {
			accent: "grad",
			warn: "t-warn",
			crit: "t-crit",
			plain: ""
		}[n.tone], o = wn(e, t.devices, this.now, this.timeZone), s = On(t.devices);
		this.gaps = this.gapsOf(this.noData, this.dayStarts);
		let c = t.devices.filter((e) => !e.ignored).length, l = c === 1 ? N(e, "monitor_head_one") : N(e, "monitor_head", { count: c }), u = jt(e, this.dayStarts, this.timeZone);
		return C`<div class="page">
      <section class="hero">
        <div class="words">
          <h2 class="hl">
            <span class="long">${n.line1}</span><span class="short">${n.line1Short}</span><br />
            <span class=${`l2 long ${a}`}>${n.line2}</span><span class=${`l2 short ${a}`}>${n.line2Short}</span>
          </h2>
          <p class="hsub">
            ${n.sub ? C`<span class="ok-line">${n.sub}</span>` : E}
            ${o.mentions.map((e) => C`${e.before}<b class=${`t-${e.tone}`}>${e.name}</b>${e.after} `)}${o.text}
          </p>
          ${r.map((e) => C`<p class="cloud"><ha-icon icon="mdi:cloud-off-outline"></ha-icon><span>${e}</span></p>`)}
          ${i ? C`<p class="cloud" role="status"><ha-icon icon="mdi:lan-disconnect"></ha-icon><span><b>${N(e, "mass_outage_title", {
			count: i.count,
			integration: Vr(i.integration)
		})}</b> ${N(e, "mass_outage_text")}</span></p>` : E}
        </div>
        ${this.readonly ? C`<pulse-dayband
                .settings=${t.settings}
                .language=${e}
                .timeZone=${this.timeZone}
                .now=${this.now}
                .recipients=${this.recipients}
              ></pulse-dayband>` : C`<pulse-dayband
                class="tappable"
                role="button"
                tabindex="0"
                .settings=${t.settings}
                .language=${e}
                .timeZone=${this.timeZone}
                .now=${this.now}
                .recipients=${this.recipients}
                @click=${() => this.fire("show-settings")}
                @keydown=${(e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), this.fire("show-settings"));
		}}
              ></pulse-dayband>`}
      </section>

      <section class="monitor" aria-label=${l}>
        <div class="axis">
          <span>${l}</span>
          <div class="days mono" style=${`grid-template-columns: ${Mt(this.dayStarts)}`}>${u.map((e) => C`<span>${e.replace(".", "")}</span>`)}</div>
          <span class="right">${N(e, "col_last")}</span>
        </div>
        ${$(s, (e) => e.key, (e) => this.renderSection(e.key, e.devices))}
      </section>

      ${this.renderFacts()}
    </div>`;
	}
	static {
		this.styles = [
			q,
			J,
			Y,
			Qr,
			o`
      :host {
        display: block;
        container-type: inline-size;
      }
      .grp-toggle {
        width: 100%;
        align-items: center;
        border: 0;
        background: none;
        font-family: inherit;
        text-align: start;
        cursor: pointer;
        --mdc-icon-size: 16px;
      }
      .grp-toggle:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
        border-radius: var(--pu-r-8);
      }
      /* ── Schlagzeile ── */
      .hero {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(360px, 470px);
        gap: var(--pu-sp-24) var(--pu-sp-48);
        align-items: end;
      }
      .hl {
        margin: 0;
        font-family: var(--pu-display);
        font-size: clamp(34px, 4.6cqi, var(--pu-fs-56));
        line-height: 1.02;
        font-weight: 800;
        letter-spacing: -0.025em;
        text-wrap: balance;
      }
      .short {
        display: none;
      }
      .hsub {
        margin: var(--pu-sp-16) 0 0;
        max-width: 46ch;
        font-size: clamp(var(--pu-fs-15), 1.7cqi, var(--pu-fs-20));
        line-height: 1.42;
        letter-spacing: -0.01em;
        color: var(--pu-muted);
        text-wrap: pretty;
      }
      .hsub b {
        font-weight: 600;
        white-space: nowrap;
      }
      .hsub b.t-ok {
        color: var(--pu-ink);
      }
      /* „2 von 10 im Takt.“ – eigene Zeile über den Sätzen */
      .ok-line {
        display: block;
        margin-bottom: var(--pu-sp-4);
        color: var(--pu-ink);
        font-weight: 600;
      }
      /* Ruhiger Sammelhinweis bei Cloud-Ausfall: grau, kein Alarm */
      .cloud {
        display: flex;
        align-items: flex-start;
        gap: var(--pu-sp-8);
        margin: var(--pu-sp-12) 0 0;
        max-width: 46ch;
        font-size: var(--pu-fs-15);
        line-height: 1.4;
        color: var(--pu-muted);
        --mdc-icon-size: 18px;
      }
      .cloud ha-icon {
        flex: none;
        margin-top: 1px;
      }
      pulse-dayband.tappable {
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      pulse-dayband:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }

      /* ── Monitor ── */
      .monitor {
        margin-top: var(--pu-sp-32);
        border-top: 1px solid var(--pu-line);
      }
      .mrow {
        width: 100%;
        min-height: max(44px, var(--pu-hit));
        padding: 0;
        border: 0;
        border-bottom: 1px solid var(--pu-line);
        background: none;
        color: var(--pu-ink);
        font: inherit;
        text-align: start;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
        transition: background 0.15s;
      }
      @media (hover: hover) {
        .mrow:hover,
        .fact.tappable:hover {
          background: color-mix(in srgb, var(--pu-ink) 3%, transparent);
        }
        .room-head:hover {
          background: color-mix(in srgb, var(--pu-ink) 8%, transparent);
        }
      }
      .mrow:active {
        background: color-mix(in srgb, var(--pu-ink) 6%, transparent);
      }
      /* Fokusring mit Luft zum Text (nur Tastatur) */
      .mrow:focus-visible,
      .room-head:focus-visible,
      .fact.tappable:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 3px;
        border-radius: var(--pu-r-8);
      }
      /* Raum-Überschrift: eigene Leiste mit Abstand, nicht wie eine Gerätezeile */
      .room-head {
        display: flex;
        align-items: center;
        gap: var(--pu-sp-8);
        width: 100%;
        min-height: max(40px, var(--pu-hit));
        margin-top: var(--pu-sp-16);
        padding: 0 var(--pu-sp-12);
        border: 0;
        border-radius: var(--pu-r-8);
        background: color-mix(in srgb, var(--pu-ink) 5%, transparent);
        color: var(--pu-ink);
        font: inherit;
        font-size: var(--pu-fs-15);
        font-weight: 700;
        text-align: start;
        cursor: pointer;
        --mdc-icon-size: 18px;
      }
      .room-head ha-icon {
        color: var(--pu-muted);
      }
      .room-head .count {
        padding: 0 8px;
        border-radius: 99px;
        background: color-mix(in srgb, var(--pu-ink) 8%, transparent);
        color: var(--pu-muted);
        font-size: 12px;
        font-weight: 600;
        line-height: 20px;
      }

      /* ── Fakten unten ── */
      .facts {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        margin-top: var(--pu-sp-32);
        border-top: 1px solid var(--pu-line);
      }
      .fact {
        display: grid;
        align-content: start;
        gap: var(--pu-sp-4);
        min-width: 0;
        padding: var(--pu-sp-16);
        border: 0;
        border-inline-start: 1px solid var(--pu-line);
        background: none;
        color: var(--pu-ink);
        font: inherit;
        text-align: start;
      }
      .fact:first-child {
        border-inline-start: 0;
        padding-inline-start: 0;
      }
      .fact.tappable {
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .fact b {
        font-size: var(--pu-fs-17);
        font-weight: 700;
        letter-spacing: -0.01em;
      }
      /* Hinweise höchstens zweizeilig statt abgeschnitten */
      .fact .sub {
        font-size: var(--pu-fs-13);
        line-height: 1.35;
        color: var(--pu-muted);
        overflow: hidden;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .fact .sub:empty {
        display: none;
      }
      .fact .line {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--pu-sp-12);
      }
      .fact ha-switch {
        pointer-events: none;
      }
      .on {
        display: inline-flex;
        align-items: center;
        gap: var(--pu-sp-4);
        --mdc-icon-size: 18px;
      }

      /* Schmaleres Panel (z. B. 1024 mit Seitenleiste): Tagesband unter die Schlagzeile */
      @container (max-width: 1000px) {
        .hero {
          grid-template-columns: minmax(0, 1fr);
        }
        pulse-dayband {
          max-width: 560px;
        }
      }
      /* Handy: Name und Status oben, Leiste darunter; Tagesband unter den Monitor */
      @container (max-width: 600px) {
        .page {
          display: flex;
          flex-direction: column;
        }
        .hero {
          display: contents;
        }
        .words {
          order: 1;
        }
        .monitor {
          order: 2;
          margin-top: var(--pu-sp-24);
        }
        pulse-dayband {
          order: 3;
          max-width: none;
          margin-top: var(--pu-sp-32);
        }
        .facts {
          order: 4;
          grid-template-columns: 1fr 1fr;
        }
        .long {
          display: none;
        }
        .short {
          display: inline;
        }
        .hl {
          font-size: clamp(34px, 10.5cqi, var(--pu-fs-42));
        }
        .hsub {
          font-size: var(--pu-fs-15);
        }
        /* Luft unter jeder Zeile (die Leiste klebt sonst an der nächsten) */
        .mrow.rowgrid {
          padding: var(--pu-sp-12) 0 18px;
        }
        .fact {
          border-inline-start: 0;
          padding-inline: 0;
          border-bottom: 1px solid var(--pu-line);
        }
        .fact:nth-child(even) {
          padding-inline-start: var(--pu-sp-16);
          border-inline-start: 1px solid var(--pu-line);
        }
        /* Zigbee-Lebenszeichen: Schalter + zweizeiliger Hinweis brauchen die ganze Breite */
        .fact.zig {
          grid-column: 1 / -1;
          padding-inline-start: 0;
          border-inline-start: 0;
        }
        .fact.zig .sub {
          -webkit-line-clamp: 3;
        }
        .fact.zig ~ .fact {
          padding-inline-start: 0;
          border-inline-start: 0;
        }
      }
    `
		];
	}
}), j("pulse-segmented", class extends k {
	static {
		this.properties = {
			options: { attribute: !1 },
			value: { type: String },
			label: { type: String }
		};
	}
	constructor() {
		super(), this.options = [], this.value = "", this.label = "";
	}
	pick(e) {
		e !== this.value && this.dispatchEvent(new CustomEvent("change", { detail: { value: e } }));
	}
	updated() {
		let e = this.renderRoot.querySelector("nav"), t = this.renderRoot.querySelector("button.active");
		if (!e || !t || e.scrollWidth <= e.clientWidth) return;
		let n = t.offsetLeft - e.offsetLeft;
		n < e.scrollLeft ? e.scrollLeft = n : n + t.offsetWidth > e.scrollLeft + e.clientWidth && (e.scrollLeft = n + t.offsetWidth - e.clientWidth);
	}
	render() {
		return C`<nav aria-label=${this.label}>
      ${this.options.map((e) => C`<button
          type="button"
          aria-current=${e.value === this.value ? "page" : E}
          class=${e.value === this.value ? "active" : ""}
          @click=${() => this.pick(e.value)}
        >
          ${e.label}
        </button>`)}
    </nav>`;
	}
	static {
		this.styles = [q, o`
      :host {
        display: block;
        max-width: 100%;
      }
      /* Four tabs in a long language on a narrow phone: swipe sideways instead of overflowing the page */
      nav {
        display: flex;
        gap: clamp(4px, 1.6vw, 14px);
        overflow-x: auto;
        scrollbar-width: none;
        overscroll-behavior-x: contain;
      }
      nav::-webkit-scrollbar {
        display: none;
      }
      button {
        position: relative;
        flex: none;
        min-height: var(--pu-hit);
        padding: 0 6px;
        border: 0;
        font: inherit;
        font-size: 14px;
        font-weight: 600;
        cursor: pointer;
        color: var(--pu-muted);
        background: transparent;
        transition: color 0.15s;
        -webkit-tap-highlight-color: transparent;
      }
      button::after {
        content: '';
        position: absolute;
        left: 6px;
        right: 6px;
        bottom: calc(50% - 15px);
        height: 2px;
        border-radius: 2px;
        background: transparent;
        transition: background 0.15s;
      }
      button.active {
        color: var(--pu-ink);
      }
      button.active::after {
        background: var(--pu-ink);
      }
      @media (hover: hover) {
        button:not(.active):hover {
          color: var(--pu-ink);
        }
      }
      button:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: -2px;
        border-radius: 8px;
      }
      @media (max-width: 420px) {
        button {
          font-size: 13px;
          padding: 0 4px;
        }
        button::after {
          left: 4px;
          right: 4px;
        }
      }
    `];
	}
});
// node_modules/lit-html/directives/live.js
var ra = Ni(class extends Pi {
	constructor(e) {
		if (super(e), e.type !== Z.PROPERTY && e.type !== Z.ATTRIBUTE && e.type !== Z.BOOLEAN_ATTRIBUTE) throw Error("The `live` directive is not allowed on child or event bindings");
		if (!Li(e)) throw Error("`live` bindings can only contain a single expression");
	}
	render(e) {
		return e;
	}
	update(e, [t]) {
		if (t === T || t === E) return t;
		let n = e.element, r = e.name;
		if (e.type === Z.PROPERTY) {
			if (t === n[r]) return T;
		} else if (e.type === Z.BOOLEAN_ATTRIBUTE) {
			if (!!t === n.hasAttribute(r)) return T;
		} else if (e.type === Z.ATTRIBUTE && n.getAttribute(r) === t + "") return T;
		return Vi(e), t;
	}
}), ia = [
	"failed",
	"check",
	"battery",
	"recovered"
], aa = {
	failed: "tpl_failed",
	check: "tpl_check",
	battery: "tpl_battery",
	recovered: "tpl_recovered"
};
j("pulse-template-sheet", class extends k {
	static {
		this.properties = {
			open: { type: Boolean },
			kind: { type: String },
			language: { type: String },
			current: { attribute: !1 },
			defaults: { attribute: !1 },
			vars: { attribute: !1 },
			example: { attribute: !1 },
			draftTitle: { state: !0 },
			draftMessage: { state: !0 }
		};
	}
	constructor() {
		super(), this.focused = "message", this.open = !1, this.kind = "failed", this.language = "en", this.current = {}, this.defaults = {}, this.vars = [], this.example = {}, this.draftTitle = "", this.draftMessage = "";
	}
	willUpdate(e) {
		(e.has("open") || e.has("kind")) && this.open && (this.draftTitle = this.value("title"), this.draftMessage = this.value("message"));
	}
	value(e) {
		let t = `${this.kind}_${e}`;
		return this.current[t] ?? this.defaults[t] ?? "";
	}
	insert(e) {
		let t = `{${e}}`, n = this.focused, r = this.renderRoot.querySelector(n === "title" ? "input" : "textarea"), i = n === "title" ? this.draftTitle : this.draftMessage, a = r?.selectionStart ?? i.length, o = r?.selectionEnd ?? i.length, s = i.slice(0, a) + t + i.slice(o);
		n === "title" ? this.draftTitle = s : this.draftMessage = s, this.updateComplete.then(() => {
			r?.focus(), r?.setSelectionRange(a + t.length, a + t.length);
		});
	}
	save(e) {
		let t = (t, n) => {
			let r = n.trim();
			return e || !r || r === this.defaults[`${this.kind}_${t}`] ? null : r;
		};
		this.dispatchEvent(new CustomEvent("template-save", {
			detail: { templates: {
				[`${this.kind}_title`]: t("title", this.draftTitle),
				[`${this.kind}_message`]: t("message", this.draftMessage)
			} },
			bubbles: !0,
			composed: !0
		})), this.close();
	}
	close() {
		this.dispatchEvent(new CustomEvent("closed", {
			bubbles: !0,
			composed: !0
		}));
	}
	render() {
		let e = this.language, t = (e) => hr(e, this.example, this.vars), n = this.current[`${this.kind}_title`] != null || this.current[`${this.kind}_message`] != null;
		return C`<pulse-sheet
      no-close
      .open=${this.open}
      .heading=${N(e, aa[this.kind])}
      .language=${e}
      @closed=${() => this.close()}
    >
      <div class="body">
        <label class="field">
          <span class="cap">${N(e, "tpl_title_field")}</span>
          <input
            type="text"
            maxlength="300"
            .value=${ra(this.draftTitle)}
            @focus=${() => {
			this.focused = "title";
		}}
            @input=${(e) => {
			e.target instanceof HTMLInputElement && (this.draftTitle = e.target.value);
		}}
          />
        </label>
        <label class="field">
          <span class="cap">${N(e, "tpl_message_field")}</span>
          <textarea
            rows="3"
            maxlength="300"
            .value=${ra(this.draftMessage)}
            @focus=${() => {
			this.focused = "message";
		}}
            @input=${(e) => {
			e.target instanceof HTMLTextAreaElement && (this.draftMessage = e.target.value);
		}}
          ></textarea>
        </label>
        <div>
          <span class="cap">${N(e, "tpl_vars")}</span>
          <div class="chips">
            ${this.vars.map((e) => C`<button class="chip" type="button" @mousedown=${(e) => e.preventDefault()} @click=${() => this.insert(e)}>{${e}}</button>`)}
          </div>
          <p class="hint">${N(e, "tpl_vars_hint")}</p>
        </div>
        ${Object.keys(this.example).length ? C`<div class="preview" aria-live="polite">
                <span class="cap">${N(e, "tpl_preview")}</span>
                <div class="bubble">
                  <b>${t(this.draftTitle) || this.example.name}</b>
                  <span>${t(this.draftMessage)}</span>
                </div>
              </div>` : E}
      </div>
      ${n ? C`<button slot="footer" class="pbtn" type="button" @click=${() => this.save(!0)}>${N(e, "tpl_reset")}</button>` : E}
      <button slot="footer" class="pbtn" type="button" @click=${() => this.close()}>${N(e, "cancel")}</button>
      <button slot="footer" class="pbtn primary" type="button" @click=${() => this.save(!1)}>${N(e, "tpl_save")}</button>
    </pulse-sheet>`;
	}
	static {
		this.styles = [
			q,
			J,
			Y,
			o`
      .body {
        display: grid;
        gap: 18px;
      }
      .cap {
        display: block;
        margin-bottom: 6px;
        font-size: var(--pu-fs-13);
        color: var(--pu-muted);
      }
      input,
      textarea {
        width: 100%;
        box-sizing: border-box;
        min-height: var(--pu-hit);
        padding: 10px 12px;
        border: 1px solid transparent;
        border-radius: 10px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
        resize: vertical;
      }
      input:focus,
      textarea:focus {
        outline: none;
        border-color: var(--pu-accent);
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .chip {
        min-height: 32px;
        padding: 0 10px;
        border: 0;
        border-radius: 999px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-13);
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        cursor: pointer;
      }
      .hint {
        margin: 8px 0 0;
        font-size: var(--pu-fs-13);
        line-height: 1.4;
        color: var(--pu-muted);
      }
      .bubble {
        display: grid;
        gap: 2px;
        padding: 12px 14px;
        border-radius: 14px;
        background: var(--pu-fill);
        font-size: var(--pu-fs-15);
        line-height: 1.35;
        white-space: pre-line;
      }
    `
		];
	}
});
// src/pulse-settings.ts
var oa = [
	2,
	5,
	10,
	20
], sa = [
	6,
	12,
	24,
	72,
	0
], ca = [{
	via: "zha",
	name: "ZHA",
	hint: "builtin_zha_hint"
}, {
	via: "matter",
	name: "Matter",
	hint: "builtin_matter_hint"
}];
j("pulse-settings", class extends k {
	static {
		this.properties = {
			snapshot: { attribute: !1 },
			page: { type: String },
			language: { type: String },
			now: { type: Number },
			recipients: { type: String },
			names: { attribute: !1 },
			timeZone: { attribute: !1 },
			editing: { state: !0 }
		};
	}
	constructor() {
		super(), this.language = "en", this.now = 0, this.recipients = "", this.names = {}, this.timeZone = void 0, this.editing = null;
	}
	save(e) {
		this.dispatchEvent(new CustomEvent("settings-change", {
			detail: { settings: e },
			bubbles: !0,
			composed: !0
		}));
	}
	fire(e, t = {}) {
		this.dispatchEvent(new CustomEvent(e, {
			detail: t,
			bubbles: !0,
			composed: !0
		}));
	}
	linkRow(e, t, n) {
		return C`<button class="row link" type="button" @click=${n}>
      <span class="label">${e}</span>
      <span class="value">${t}</span>
      <ha-icon class="chev" icon="mdi:chevron-right"></ha-icon>
    </button>`;
	}
	z2mOptionRow(e, t, n, r, i) {
		let a = this.language, o = C`<span class="label">${N(a, e)}<small>${N(a, t)}</small></span>`;
		return n ? C`<div class="row">${o}<span class="value t-ok on"><ha-icon icon="mdi:check-circle"></ha-icon>${N(a, "zigbee_active")}</span></div>` : typeof r == "number" && this.now - r < 120 ? C`<div class="row">${o}<span class="value">${N(a, "zigbee_requested")}</span></div>` : this.toggleRow(o, !1, () => this.fire(i));
	}
	renderBuiltin() {
		let e = this.language, t = ca.filter((e) => (this.snapshot.builtin?.[e.via] ?? 0) > 0);
		return t.length === 0 ? E : C`<section class="section">
      <h3 class="section-title">${N(e, "builtin_title")}</h3>
      <div class="list">
        ${t.map((t) => C`<div class="row">
            <span class="label">${t.name}<small>${N(e, t.hint)}</small></span>
            <span class="value t-ok on"
              ><ha-icon icon="mdi:check-circle"></ha-icon>${this.snapshot.builtin?.[t.via] ?? 0}</span
            >
          </div>`)}
      </div>
    </section>`;
	}
	onZ2mBase(e) {
		let t = e.target;
		if (!(t instanceof HTMLInputElement)) return;
		let n = this.snapshot.settings.z2m_base, r = Bt(t.value);
		r === null ? (A(this, N(this.language, "z2m_base_invalid")), t.value = n) : (t.value = r, r !== n && this.save({ z2m_base: r }));
	}
	targetLabel(e) {
		return this.names[e] ?? Ar(e);
	}
	toggleTarget(e, t) {
		let n = this.snapshot.settings.targets ?? this.snapshot.default_targets ?? this.snapshot.targets, r = t ? [.../* @__PURE__ */ new Set([...n, e])] : n.filter((t) => t !== e);
		this.save({ targets: r });
	}
	times(e) {
		return Gt(e).map((e) => ({
			value: e,
			label: e
		}));
	}
	togglePerson(e, t) {
		let n = nr(this.snapshot.settings), r = t ? [.../* @__PURE__ */ new Set([...n, e])] : n.filter((t) => t !== e);
		this.save({ arrive_home: r.length ? { persons: r } : {
			enabled: !1,
			persons: []
		} });
	}
	pickerRow(e, t, n, r, i) {
		let a = this.language;
		return C`<div class=${i ? "row has-icon" : "row"}>
      ${i ? C`<ha-icon class=${`ico ${i.tone}`} icon=${i.icon}></ha-icon>` : E}
      <span class="label">${N(a, e)}</span>
      <pulse-picker
        .language=${a}
        .label=${N(a, e)}
        .value=${t}
        .options=${n}
        @change=${(e) => r(e.detail.value)}
      ></pulse-picker>
    </div>`;
	}
	toggleRow(e, t, n, r = !1) {
		return C`<div
      class=${r ? "row has-icon tappable" : "row tappable"}
      role="switch"
      tabindex="0"
      aria-checked=${t ? "true" : "false"}
      @click=${() => n(!t)}
      @keydown=${(e) => {
			(e.key === "Enter" || e.key === " ") && (e.preventDefault(), n(!t));
		}}
    >
      ${e}
      <ha-switch tabindex="-1" aria-hidden="true" .checked=${t}></ha-switch>
    </div>`;
	}
	switchRow(e, t, n, r) {
		let i = this.language;
		return this.toggleRow(C`<span class="label">${N(i, e)}${r ? C`<small>${N(i, r)}</small>` : E}</span>`, t, n);
	}
	renderManual() {
		let e = this.language, t = Sr(this.snapshot.devices);
		return C`<section class="section">
      <h3 class="section-title">${N(e, "manual_title")}</h3>
      <div class="list">
        ${t.map((t) => C`<div class="row has-icon manual">
            <button class="open" type="button" @click=${() => this.fire("open", { id: t.id })}>
              <ha-icon class="ico" icon=${t.icon}></ha-icon>
              <span class="label">${t.name}<small>${xr(t)}</small></span>
            </button>
            <button
              class="remove"
              type="button"
              aria-label=${N(e, "manual_remove", { name: t.name })}
              title=${N(e, "manual_remove", { name: t.name })}
              @click=${() => this.fire("manual-remove", {
			id: t.id,
			name: t.name
		})}
            >
              <ha-icon icon="mdi:minus-circle-outline"></ha-icon>
            </button>
          </div>`)}
        <button class="row action has-icon" type="button" @click=${() => this.fire("manual-add-open")}>
          <ha-icon class="ico add" icon="mdi:plus"></ha-icon>${N(e, "manual_add")}
        </button>
      </div>
      <p class="section-foot">${N(e, "manual_hint")}</p>
    </section>`;
	}
	renderBatteryNotes() {
		let e = this.language, t = this.snapshot.summary.battery_notes ?? 0;
		if (!t) return E;
		let n = this.snapshot.settings;
		return C`<section class="section">
      <h3 class="section-title">Battery Notes</h3>
      <div class="list">
        <button class="row action" type="button" @click=${() => this.fire("battery-notes-import", { overwrite: !1 })}>
          <span class="label">${N(e, "notes_import")}<small>${N(e, "notes_import_hint", { count: t })}</small></span>
        </button>
        <button class="row action" type="button" @click=${() => this.fire("battery-notes-import", { overwrite: !0 })}>
          <span class="label">${N(e, "notes_overwrite")}<small>${N(e, "notes_overwrite_hint")}</small></span>
        </button>
        ${this.switchRow("notes_follow", n.battery_notes_follow ?? !0, (e) => this.save({ battery_notes_follow: e }), "notes_follow_hint")}
      </div>
    </section>`;
	}
	renderAreas() {
		let e = this.language, t = this.snapshot.areas ?? [], n = new Set(this.snapshot.settings.seasonal_areas ?? []), r = [{
			value: "normal",
			label: N(e, "label_normal")
		}, {
			value: "seasonal",
			label: N(e, "label_seasonal")
		}], i = (e, t) => {
			let r = new Set(n);
			t === "seasonal" ? r.add(e) : r.delete(e), this.save({ seasonal_areas: [...r] });
		};
		return C`<section class="section">
      <h3 class="section-title">${N(e, "seasonal_areas_title")}</h3>
      ${t.length ? C`<div class="list">
              ${t.map((t) => C`<div class="row">
                  <span class="label">${t.name}</span>
                  <pulse-picker
                    .language=${e}
                    .label=${t.name}
                    .value=${n.has(t.id) ? "seasonal" : "normal"}
                    .options=${r}
                    @change=${(e) => i(t.id, e.detail.value)}
                  ></pulse-picker>
                </div>`)}
            </div>` : E}
      <p class="section-foot">${N(e, t.length ? "seasonal_areas_hint" : "seasonal_areas_none")}</p>
    </section>`;
	}
	renderLabels() {
		let e = this.language, t = this.snapshot.labels ?? [], n = this.snapshot.settings, r = new Set(n.ignore_labels ?? []), i = new Set(n.seasonal_labels ?? []), a = [
			{
				value: "normal",
				label: N(e, "label_normal")
			},
			{
				value: "ignore",
				label: N(e, "label_ignore")
			},
			{
				value: "seasonal",
				label: N(e, "label_seasonal")
			}
		], o = (e, t) => {
			let n = new Set(r), a = new Set(i);
			n.delete(e), a.delete(e), t === "ignore" && n.add(e), t === "seasonal" && a.add(e), this.save({
				ignore_labels: [...n],
				seasonal_labels: [...a]
			});
		};
		return C`<section class="section">
      <h3 class="section-title">${N(e, "labels_title")}</h3>
      ${t.length ? C`<div class="list">
              ${t.map((t) => C`<div class="row">
                  <span class="label">${t.name}</span>
                  <pulse-picker
                    .language=${e}
                    .label=${t.name}
                    .value=${i.has(t.id) ? "seasonal" : r.has(t.id) ? "ignore" : "normal"}
                    .options=${a}
                    @change=${(e) => o(t.id, e.detail.value)}
                  ></pulse-picker>
                </div>`)}
            </div>` : E}
      <p class="section-foot">${N(e, t.length ? "labels_hint" : "labels_none")}</p>
    </section>`;
	}
	renderOptionsPage(e, t) {
		let n = this.language, r = this.snapshot.settings, i = this.snapshot.z2m;
		return C`
      <section class="hero">
        <div class="words">
          <h2 class="hl">${N(n, e === 1 ? "options_hl1_one" : "options_hl1", { count: e })}<br /><span class="grad">${N(n, "options_hl2")}</span></h2>
          <p class="hsub">${r.mains_beta ? N(n, "options_sub_mains", { mains: t }) : N(n, "options_sub")}</p>
        </div>
      </section>

      <div class="cols">
      <section class="section">
        <h3 class="section-title">${N(n, "options_watch")}</h3>
        <div class="list">
          ${this.switchRow("mains_beta", r.mains_beta ?? !0, (e) => this.save({ mains_beta: e }), "mains_beta_hint")}
          ${r.mains_beta ? this.linkRow(N(n, "mains_devices"), String(t), () => this.fire("show-devices", { filter: "mains" })) : E}
        </div>
      </section>

      ${this.renderManual()}

      ${this.renderLabels()}

      ${this.renderAreas()}

      ${this.renderBatteryNotes()}

      ${this.renderBuiltin()}

      <section class="section">
        <h3 class="section-title">${N(n, "zigbee")}</h3>
        ${i.present ? C`<div class="list z2m">
                ${this.z2mOptionRow("welcome_zigbee_title", "zigbee_hint", i.last_seen && i.availability, i.requested_at, "enable-z2m")}
                ${this.z2mOptionRow("health_title", "health_hint", i.health === !0, i.health_requested_at, "enable-z2m-health")}
              </div>` : E}
        <details class="list adv">
          <summary class="row">
            <span class="label">${N(n, "advanced")}</span>
            <ha-icon class="chev" icon="mdi:chevron-down"></ha-icon>
          </summary>
          <label class="row">
            <span class="label">${N(n, "z2m_base")}</span>
            <input
              class="text"
              type="text"
              spellcheck="false"
              autocomplete="off"
              autocapitalize="off"
              placeholder="zigbee2mqtt"
              .value=${r.z2m_base}
              @change=${(e) => this.onZ2mBase(e)}
              @keydown=${(e) => {
			e.key === "Enter" && e.currentTarget instanceof HTMLInputElement && e.currentTarget.blur();
		}}
            />
          </label>
          <p class="row adv-hint">${N(n, "z2m_base_hint")}</p>
        </details>
      </section>

      </div>
    `;
	}
	render() {
		let e = this.language, t = this.snapshot, n = t.settings, r = n.targets ?? t.default_targets ?? t.targets, i = [
			{
				value: "now",
				label: N(e, "level_now")
			},
			{
				value: "daily",
				label: N(e, "level_daily")
			},
			{
				value: "off",
				label: N(e, "level_off")
			}
		], a = (e, t, r, a) => this.pickerRow(t, n.levels[e], i, (t) => this.save({ levels: { [e]: t } }), {
			icon: r,
			tone: a
		}), o = nr(n), s = rr(e, n), c = Zt(t.devices), l = n.templates ?? {}, u = B(t.devices), d = u.filter((e) => e.mains && !e.manual).length, f = u.find((e) => e.area && !e.mains) ?? u[0];
		return this.page === "options" ? this.renderOptionsPage(u.length, d) : C`
      <section class="hero">
        <div class="words">
          <h2 class="hl">${s.line1}<br /><span class="grad">${s.line2}</span></h2>
          <p class="hsub">${s.sub}</p>
        </div>
        <pulse-dayband
          .settings=${n}
          .language=${e}
          .timeZone=${this.timeZone}
          .now=${this.now}
          .recipients=${this.recipients}
        ></pulse-dayband>
      </section>

      <div class="cols">

      <section class="section">
        <h3 class="section-title">${N(e, "recipients")}</h3>
        <div class="list">
          ${t.targets.length ? t.targets.map((e) => this.toggleRow(C`<ha-icon class="ico" icon=${kr(e)}></ha-icon>
                      <span class=${this.names[e] ? "label" : "label capname"}>${this.targetLabel(e)}</span>`, r.includes(e), (t) => this.toggleTarget(e, t), !0)) : C`<div class="row"><span class="label muted">${N(e, "recipients_none")}</span></div>`}
        </div>
        ${t.targets.length ? C`<p class="section-foot">${N(e, "recipients_hint")}</p>` : E}
      </section>

      <section class="section">
        <h3 class="section-title">${N(e, "when")}</h3>
        <div class="list">
          ${a("failed", "level_failed", "mdi:heart-broken-outline", "t-crit")}
          ${a("check", "level_check", "mdi:alert-circle-outline", "t-warn")}
          ${a("battery", "level_battery", "mdi:battery-low", "")}
        </div>
        <p class="section-foot">${N(e, "levels_hint")}</p>
      </section>

      <section class="section">
        <h3 class="section-title">${N(e, "times")}</h3>
        <div class="list">
          ${this.pickerRow("summary_time", n.summary_time, this.times(n.summary_time), (e) => this.save({ summary_time: e }))}
          ${this.switchRow("weekly_summary", n.weekly_summary ?? !1, (e) => this.save({ weekly_summary: e }), "weekly_summary_hint")}
          ${n.weekly_summary ? this.pickerRow("weekly_day", String(n.weekly_day ?? 6), qr(e), (e) => this.save({ weekly_day: Number(e) })) : E}
          ${this.switchRow("quiet", n.quiet.enabled, (e) => this.save({ quiet: { enabled: e } }))}
          ${n.quiet.enabled ? C`${this.pickerRow("quiet_from", n.quiet.start, this.times(n.quiet.start), (e) => this.save({ quiet: { start: e } }))}
                ${this.pickerRow("quiet_to", n.quiet.end, this.times(n.quiet.end), (e) => this.save({ quiet: { end: e } }))}` : E}
        </div>
        ${n.quiet.enabled ? C`<p class="section-foot">${N(e, "quiet_hint")}</p>` : E}
      </section>

      <section class="section">
        <h3 class="section-title">${N(e, "special")}</h3>
        <div class="list">
          ${this.switchRow("critical", n.critical_alerts, (e) => this.save({ critical_alerts: e }), "critical_hint")}
          ${this.linkRow(N(e, "important_devices"), String(c), () => this.fire("show-devices", { filter: "important" }))}
          ${this.pickerRow("important_unreachable", String(n.important_unreachable_minutes ?? 10), oa.map((t) => ({
			value: String(t),
			label: N(e, "after_minutes", { n: t })
		})), (e) => this.save({ important_unreachable_minutes: Number(e) }))}
          ${this.pickerRow("often_calm", String(n.often_calm_hours ?? 24), sa.map((t) => ({
			value: String(t),
			label: t ? N(e, "often_calm_after", { n: t }) : N(e, "often_calm_week")
		})), (e) => this.save({ often_calm_hours: Number(e) }))}
          ${this.switchRow("arrive", n.arrive_home.enabled, (e) => this.save({ arrive_home: {
			enabled: e,
			persons: o.length || !e ? o : t.persons.slice(0, 1)
		} }), "arrive_hint")}
          ${n.arrive_home.enabled ? t.persons.length ? t.persons.map((e) => this.toggleRow(C`<ha-icon class="ico" icon="mdi:account-outline"></ha-icon>
                        <span class="label">${this.names[e] ?? e}</span>`, o.includes(e), (t) => this.togglePerson(e, t), !0)) : C`<div class="row"><span class="label muted">${N(e, "persons_none")}</span></div>` : E}
          ${this.switchRow("recovered", n.recovered, (e) => this.save({ recovered: e }), "recovered_hint")}
        </div>
      </section>

      <section class="section">
        <h3 class="section-title">${N(e, "texts")}</h3>
        <div class="list">
          ${ia.map((t) => this.linkRow(N(e, aa[t]), N(e, l[`${t}_title`] != null || l[`${t}_message`] != null ? "tpl_custom" : "tpl_default"), () => {
			this.editing = t;
		}))}
        </div>
        <p class="section-foot">${N(e, "texts_hint")}</p>
      </section>

      <section class="section">
        <h3 class="section-title">${N(e, "try_it")}</h3>
        <div class="list">
          <button class="row action" type="button" @click=${() => this.fire("test")}>${N(e, "test")}</button>
          <button class="row action" type="button" @click=${() => this.fire("summary")}>${N(e, "summary_now")}</button>
        </div>
      </section>
      </div>
      <pulse-template-sheet
        .open=${this.editing !== null}
        .kind=${this.editing ?? "failed"}
        .language=${e}
        .current=${l}
        .defaults=${t.template_defaults ?? {}}
        .vars=${t.template_vars ?? []}
        .example=${_r(f)}
        @template-save=${(e) => this.save({ templates: e.detail.templates })}
        @closed=${() => {
			this.editing = null;
		}}
      ></pulse-template-sheet>
    `;
	}
	static {
		this.styles = [
			q,
			J,
			Y,
			o`
      :host {
        display: block;
        container-type: inline-size;
      }
      /* Schlagzeile wie in der Übersicht, das Tagesband zeigt live, was die Einstellungen bewirken */
      .hero {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(340px, 470px);
        gap: 24px 48px;
        align-items: end;
        margin-bottom: 32px;
      }
      .hl {
        margin: 0;
        font-family: var(--pu-display);
        font-size: clamp(32px, 4.2cqi, var(--pu-fs-56));
        line-height: 1.04;
        font-weight: 800;
        letter-spacing: -0.025em;
        text-wrap: balance;
      }
      .hsub {
        margin: 14px 0 0;
        max-width: 46ch;
        font-size: clamp(var(--pu-fs-15), 1.6cqi, var(--pu-fs-17));
        line-height: 1.42;
        letter-spacing: -0.01em;
        color: var(--pu-muted);
        text-wrap: pretty;
      }
      /* Abschnitte in zwei Spalten, auf schmalen Bildschirmen eine */
      .cols {
        columns: 2 380px;
        column-gap: 24px;
        padding-top: 24px;
        border-top: 1px solid var(--pu-line);
      }
      .section {
        break-inside: avoid;
        margin-bottom: 28px;
      }
      .z2m {
        margin-bottom: var(--pu-sp-12);
      }
      .on {
        display: inline-flex;
        align-items: center;
        gap: var(--pu-sp-4);
        --mdc-icon-size: 18px;
      }
      .row .value.t-ok {
        color: var(--pu-ok-text);
      }
      /* Device added by hand: the row opens the detail, the minus removes it */
      .manual {
        padding: 0;
        gap: 0;
      }
      .manual .open {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 12px;
        min-height: max(48px, var(--pu-hit));
        padding: 6px 4px 6px 16px;
        border: 0;
        background: none;
        color: inherit;
        font: inherit;
        text-align: start;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .manual .open .ico {
        flex: none;
        color: var(--pu-muted);
        --mdc-icon-size: 20px;
      }
      .manual .open .label small {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .manual .remove {
        flex: none;
        display: grid;
        place-items: center;
        width: var(--pu-hit);
        height: var(--pu-hit);
        margin-inline-end: 6px;
        border: 0;
        border-radius: 50%;
        background: none;
        color: var(--pu-crit-text);
        cursor: pointer;
        --mdc-icon-size: 22px;
        -webkit-tap-highlight-color: transparent;
      }
      .manual button:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: -2px;
      }
      @media (hover: hover) {
        .manual .open:hover,
        .manual .remove:hover {
          background: color-mix(in srgb, var(--primary-text-color) 4%, transparent);
        }
      }
      .row > .ico.add {
        color: var(--pu-accent);
      }
      .capname {
        text-transform: capitalize;
      }
      /* „Erweitert“: zugeklappte Zeile, darin das Zigbee2MQTT-Thema */
      .adv summary {
        list-style: none;
        cursor: pointer;
        -webkit-tap-highlight-color: transparent;
      }
      .adv summary::-webkit-details-marker {
        display: none;
      }
      .adv summary:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: -2px;
      }
      .adv .chev {
        transition: transform 0.2s;
      }
      .adv[open] .chev {
        transform: rotate(180deg);
      }
      .adv-hint {
        margin: 0;
        font-size: var(--pu-fs-13);
        line-height: 1.4;
        color: var(--pu-muted);
      }
      /* Textfeld rechts in der Zeile, ruhig wie ein Wert */
      .text {
        flex: 0 1 50%;
        min-width: 0;
        min-height: var(--pu-hit);
        padding: 0 10px;
        box-sizing: border-box;
        border: 1px solid transparent;
        border-radius: 8px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        font-size: var(--pu-fs-15);
        text-align: end;
      }
      .text:focus {
        outline: none;
        border-color: var(--pu-accent);
      }
      @container (max-width: 1000px) {
        .hero {
          grid-template-columns: minmax(0, 1fr);
        }
        pulse-dayband {
          max-width: 560px;
        }
      }
      @container (max-width: 600px) {
        .hl {
          font-size: clamp(30px, 9.5cqi, 40px);
        }
        .hsub {
          font-size: var(--pu-fs-15);
        }
        .hero {
          margin-bottom: 24px;
        }
      }
    `
		];
	}
});
// src/pulse-panel.ts
function la(e) {
	if (typeof e != "object" || !e) return !1;
	let t = Reflect.get(e, "entity_id"), n = Reflect.get(e, "name");
	return typeof t == "string" && typeof n == "string";
}
function ua() {
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}
function da() {
	let e = ua();
	if (!e) return null;
	try {
		return ai(e, "26.12.16", ei.length > 0);
	} catch {
		return null;
	}
}
function fa(e) {
	return [
		e.language,
		e.themes?.darkMode,
		e.dockedSidebar,
		e.kioskMode,
		e.config?.time_zone,
		e.locale?.time_format,
		e.user?.is_admin
	].join("|");
}
var pa = class extends k {
	static {
		this.properties = {
			hass: { attribute: !1 },
			narrow: { type: Boolean },
			route: { attribute: !1 },
			snapshot: { state: !0 },
			now: { state: !0 },
			openId: { state: !0 },
			welcome: { state: !0 },
			error: { state: !0 },
			groupBy: { state: !0 },
			sortBy: { state: !0 },
			filter: { state: !0 },
			pauseDate: { state: !0 },
			confirmZigbee: { state: !0 },
			confirmHealth: { state: !0 },
			addOpen: { state: !0 },
			stockOpen: { state: !0 },
			candidates: { state: !0 },
			batch: { state: !0 },
			change: { state: !0 },
			powerFor: { state: !0 },
			powerChoices: { state: !0 }
		};
	}
	constructor() {
		super(), this.unsub = null, this.retryDelay = dr, this.namesCache = {
			key: "{}",
			value: {}
		}, this.spans = F((e) => Wn(e)), this.watched = F((e) => B(e)), this.dayStarts = F((e) => kt(e)), this.onMenuHidden = (e) => {
			let t = e.composedPath()[0];
			t instanceof HTMLElement && t.localName.endsWith("dropdown") && Ge();
		}, this.deepLink = "", this.subscribedLanguage = "", this.fetchHeartbeat = async (e, t) => this.hass ? await this.hass.callWS({
			type: "pulse/heartbeat",
			device_ids: e,
			days: t
		}) : null, this.fetchTimes = async (e, t) => this.hass ? await this.hass.callWS({
			type: "pulse/report_times",
			device_id: e,
			day_start: t
		}) : null, this.dueIds = F((e) => (e.summary.due_batteries ?? []).map((e) => e.id)), this.narrow = !1, this.snapshot = null, this.now = Date.now() / 1e3, this.openId = null, this.welcome = da(), this.error = null;
		let e = Xr(ua());
		this.groupBy = e.group, this.sortBy = e.sort, this.pauseDate = null, this.filter = null, this.confirmZigbee = !1, this.confirmHealth = !1, this.addOpen = !1, this.stockOpen = !1, this.candidates = null, this.batch = {
			open: !1,
			mode: "replaced",
			ids: []
		}, this.change = {
			open: !1,
			id: "",
			at: 0
		}, this.powerFor = null, this.powerChoices = null;
	}
	get language() {
		return this.hass?.language ?? "en";
	}
	get timeZone() {
		return Tt(this.hass?.config?.time_zone);
	}
	get timeFormat() {
		return Lt(this.hass?.locale?.time_format);
	}
	get readonly() {
		return !sn(this.hass?.user);
	}
	get view() {
		let e = this.route?.path ?? "";
		return e.startsWith("/settings") ? this.readonly ? "overview" : "settings" : e.startsWith("/options") ? this.readonly ? "overview" : "options" : e.startsWith("/devices") ? "devices" : "overview";
	}
	connectedCallback() {
		super.connectedCallback(), Ue(), this.addEventListener("wa-after-hide", this.onMenuHidden), this.openDeepLink(), this.now = Date.now() / 1e3, this.clock = window.setInterval(() => {
			this.now = Date.now() / 1e3;
		}, 3e4), this.ensureSubscribed();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.removeEventListener("wa-after-hide", this.onMenuHidden), window.clearInterval(this.clock), window.clearTimeout(this.retryTimer), this.retryTimer = void 0, this.unsubscribe();
	}
	unsubscribe() {
		let e = this.unsub;
		this.unsub = null, e?.then((e) => Promise.resolve(e()).catch(() => void 0), () => void 0);
	}
	openDeepLink() {
		let e = new URLSearchParams(location.search).get("device") ?? "";
		e && e !== this.deepLink && (this.openId = e), this.deepLink = e;
	}
	willUpdate(e) {
		e.has("route") && this.openDeepLink(), this.hass?.user && this.readonly && ["/settings", "/options"].some((e) => (this.route?.path ?? "").startsWith(e)) && Re("/pulse", !0);
	}
	shouldUpdate(e) {
		if (this.ensureSubscribed(), e.size !== 1 || !e.has("hass")) return !0;
		let t = e.get("hass");
		if (!t || !this.hass) return !0;
		let n = this.namesCache.value;
		return fa(t) !== fa(this.hass) || this.names() !== n;
	}
	updated() {
		this.toggleAttribute("dark", this.hass?.themes?.darkMode === !0);
	}
	ensureSubscribed() {
		this.hass && this.isConnected && (this.unsub && this.subscribedLanguage !== this.hass.language && this.unsubscribe(), !this.unsub && this.retryTimer === void 0 && this.subscribe());
	}
	subscribe() {
		if (!this.hass) return;
		this.subscribedLanguage = this.hass.language;
		let e = this.hass.connection.subscribeMessage((e) => {
			this.snapshot = e, this.now = Date.now() / 1e3, this.error = null, this.retryDelay = dr;
		}, {
			type: "pulse/subscribe",
			language: this.hass.language
		});
		this.unsub = e, e.catch((t) => {
			if (this.unsub !== e || (this.unsub = null, this.error = ze(t), !this.isConnected)) return;
			let n = this.retryDelay;
			this.retryDelay = pr(n), this.retryTimer = window.setTimeout(() => {
				this.retryTimer = void 0, this.ensureSubscribed();
			}, n);
		});
	}
	async call(e, t) {
		if (this.hass) try {
			let n = await this.hass.callWS(e);
			return t && A(this, t), n ?? null;
		} catch (e) {
			A(this, ze(e));
			return;
		}
	}
	go(e) {
		e !== "devices" && (this.filter = null), Re(e === "overview" ? "/pulse" : `/pulse/${e}`);
	}
	loaded() {
		let e = this.snapshot;
		return e === null || e.loaded === !1 ? null : e;
	}
	onDeviceChange(e, t) {
		let n = this.loaded()?.devices.find((t) => t.id === e);
		this.call({
			type: "pulse/device",
			device_id: e,
			...t
		}), t.ignored === !0 && n && (this.openId = null, A(this, N(this.language, "ignored_done", { name: n.name }), {
			text: N(this.language, "undo"),
			action: () => void this.call({
				type: "pulse/device",
				device_id: e,
				ignored: !1
			})
		}));
	}
	async onReplaced(e) {
		let t = this.language;
		await this.call({
			type: "pulse/replaced",
			device_id: e
		}) !== void 0 && (this.openId = null, A(this, N(t, "replaced_done"), {
			text: N(t, "undo"),
			action: () => void this.onUndoReplaced(e)
		}));
	}
	onBatchOpen(e, t) {
		this.readonly || e !== "replaced" && e !== "battery" && e !== "flags" || (this.openId = null, this.batch = {
			open: !0,
			mode: e,
			ids: t
		});
	}
	onChangeOpen(e, t) {
		this.readonly || (this.openId = null, this.change = {
			open: !0,
			id: e,
			at: t
		});
	}
	onChangeClosed() {
		this.change.open && (this.change = {
			...this.change,
			open: !1
		}, this.openId = this.change.id);
	}
	async onChangeEdit(e, t) {
		let n = this.language, { id: r, at: i } = this.change;
		this.onChangeClosed();
		let a = await this.call(e ? {
			type: "pulse/replaced_remove",
			device_id: r,
			at: i
		} : {
			type: "pulse/replaced_move",
			device_id: r,
			from: i,
			...t === void 0 ? {} : { at: t }
		});
		if (a === void 0) return;
		let o = Reflect.get(Object(a), e ? "removed" : "moved") === !0;
		A(this, N(n, o ? e ? "change_removed" : "change_moved" : "change_gone"));
	}
	async onReplacedMany(e, t) {
		let n = this.language;
		if (this.batch = {
			...this.batch,
			open: !1
		}, e.length === 1) {
			let r = e[0];
			if (await this.call({
				type: "pulse/replaced",
				device_id: r,
				...t === void 0 ? {} : { at: t }
			}) === void 0) return;
			A(this, N(n, "replaced_done"), {
				text: N(n, "undo"),
				action: () => void this.onUndoReplaced(r)
			});
			return;
		}
		let r = await this.call({
			type: "pulse/replaced_many",
			device_ids: e,
			...t === void 0 ? {} : { at: t }
		});
		if (r === void 0) return;
		let i = Number(Reflect.get(Object(r), "count")) || 0;
		A(this, N(n, "batch_done_replaced", { count: i }));
	}
	async onFlagsMany(e, t) {
		if (this.batch = {
			...this.batch,
			open: !1
		}, !this.hass) return;
		let n = this.loaded()?.devices ?? [], r = 0;
		for (let i of e) {
			let e = n.find((e) => e.id === i);
			if (e) {
				if (await this.call({
					type: "pulse/device",
					device_id: i,
					...Kr(e, t)
				}) === void 0) break;
				r++;
			}
		}
		r && A(this, N(this.language, "batch_done_flags", { count: r }));
	}
	async onPauseDate() {
		let e = this.pauseDate === null ? null : Wr(this.pauseDate, Date.now() / 1e3, this.timeZone);
		e !== null && (this.pauseDate = null, await this.call({
			type: "pulse/pause",
			hours: e
		}, N(this.language, "pause_done")));
	}
	async onBatteryMany(e, t) {
		this.batch = {
			...this.batch,
			open: !1
		};
		let n = await this.call({
			type: "pulse/devices_battery",
			device_ids: e,
			...t
		});
		if (n === void 0) return;
		let r = Number(Reflect.get(Object(n), "count")) || 0;
		A(this, N(this.language, "batch_done_battery", { count: r }));
	}
	async onNotesImport(e) {
		let t = await this.call({
			type: "pulse/battery_notes_import",
			overwrite: e
		});
		if (t === void 0) return;
		let n = Number(Reflect.get(Object(t), "types")) || 0, r = Number(Reflect.get(Object(t), "changes")) || 0;
		A(this, N(this.language, "notes_done", {
			types: n,
			changes: r
		}));
	}
	async onPowerOpen(e) {
		if (this.readonly) return;
		this.openId = null, this.powerChoices = null, this.powerFor = e;
		let t = await this.call({ type: "pulse/power_switch_choices" }), n = Reflect.get(Object(t), "choices");
		this.powerChoices = Array.isArray(n) ? n.filter(la) : [];
	}
	async onPowerPick(e) {
		let t = this.powerFor;
		this.powerFor = null, t && (await this.call({
			type: "pulse/power_switch",
			device_id: t,
			entity_id: e
		}, N(this.language, e ? "power_switch_done" : "power_switch_removed")), this.openId = t);
	}
	async onUndoReplaced(e) {
		let t = this.language, n = await this.call({
			type: "pulse/replaced_undo",
			device_id: e
		});
		if (n === void 0) return;
		let r = Reflect.get(Object(n), "undone") === !0;
		A(this, N(t, r ? "replaced_undone" : "replaced_undo_failed"));
	}
	async onConfirmZigbee() {
		this.confirmZigbee = !1, await this.call({ type: "pulse/enable_z2m" }, N(this.language, "zigbee_sent"));
	}
	async onConfirmHealth() {
		this.confirmHealth = !1, await this.call({ type: "pulse/enable_z2m_health" }, N(this.language, "zigbee_sent"));
	}
	async onAddOpen() {
		if (this.readonly) return;
		this.candidates = null, this.addOpen = !0;
		let e = await this.call({ type: "pulse/manual_candidates" });
		this.candidates = yr(e);
	}
	async onManualAdd(e) {
		let t = this.candidates?.find((t) => t.id === e)?.name ?? "";
		this.addOpen = !1, await this.call({
			type: "pulse/manual_device",
			device_id: e,
			add: !0
		}, N(this.language, "manual_added", { name: t }));
	}
	async onManualRemove(e, t) {
		this.readonly || await this.call({
			type: "pulse/manual_device",
			device_id: e,
			add: !1
		}, N(this.language, "manual_removed", { name: t }));
	}
	onPartnerDismiss(e, t) {
		this.readonly || this.call({
			type: "pulse/partner_suggestion_dismiss",
			device_id: e,
			partner_id: t
		});
	}
	async onTest() {
		let e = await this.call({ type: "pulse/test" });
		if (e === void 0) return;
		let t = Reflect.get(Object(e), "targets"), n = Array.isArray(t) ? t.length : 0;
		A(this, n ? N(this.language, "test_done", { count: n }) : N(this.language, "test_none"));
	}
	async onSummary() {
		let e = await this.call({ type: "pulse/summary" });
		e !== void 0 && A(this, N(this.language, Reflect.get(Object(e), "sent") ? "summary_sent" : "summary_empty"));
	}
	onMenu(e) {
		let t = M(e);
		if (t === "summary" && !this.readonly) this.onSummary();
		else if (t === "welcome") this.welcome = "welcome";
		else if (t === "integration") Re("/config/integrations/integration/pulse");
		else if (this.readonly) return;
		else if (t === "resume") this.call({
			type: "pulse/pause",
			resume: !0
		}, N(this.language, "pause_resumed"));
		else if (t === "pause:date") this.pauseDate = K(this.now + 604800, this.timeZone);
		else if (t?.startsWith("pause:")) {
			let e = t.slice(6);
			this.call({
				type: "pulse/pause",
				hours: e === "open" ? null : Number(e)
			}, N(this.language, "pause_done"));
		}
	}
	welcomeDone() {
		this.welcome = null;
		let e = ua();
		try {
			e && oi(e, "26.12.16");
		} catch {}
	}
	zigbeeOffer(e) {
		return !e.z2m.present || this.readonly ? "none" : e.z2m.last_seen && e.z2m.availability ? "on" : "offer";
	}
	names() {
		let e = {}, t = this.hass?.states ?? {}, n = this.loaded();
		for (let r of n?.targets ?? []) {
			let n = (r.startsWith("notify.") ? t[r] : t[`device_tracker.${r.replace(/^mobile_app_/, "")}`])?.attributes.friendly_name;
			typeof n == "string" && (e[r] = n);
		}
		for (let r of n?.persons ?? []) {
			let n = t[r]?.attributes.friendly_name;
			typeof n == "string" && (e[r] = n);
		}
		let r = JSON.stringify(e);
		return r !== this.namesCache.key && (this.namesCache = {
			key: r,
			value: e
		}), this.namesCache.value;
	}
	recipients(e, t) {
		let n = this.language;
		if (this.readonly) return "";
		let r = (e.settings.targets ?? e.default_targets ?? e.targets).filter((t) => e.targets.includes(t));
		if (!r.length) return N(n, "day_nobody");
		let i = r.slice(0, 2).map((e) => t[e] ?? Ar(e)).join(", ");
		return N(n, "day_to", { names: r.length > 2 ? `${i} +${r.length - 2}` : i });
	}
	renderHead() {
		let e = this.language, t = [
			{
				value: "overview",
				label: N(e, "tab_overview")
			},
			{
				value: "devices",
				label: N(e, "tab_devices")
			},
			...this.readonly ? [] : [{
				value: "settings",
				label: N(e, "tab_notify")
			}, {
				value: "options",
				label: N(e, "tab_options")
			}]
		];
		return C`<header class="head">
      <div class="brand" title=${N(e, "subtitle")}>
        <pulse-mark flat></pulse-mark>
        <span>${N(e, "title")}</span>
      </div>
      <pulse-segmented
        .options=${t}
        .value=${this.view}
        .label=${N(e, "title")}
        @change=${(e) => {
			let t = e.detail.value;
			(t === "overview" || t === "devices" || t === "settings" || t === "options") && this.go(t);
		}}
      ></pulse-segmented>
    </header>`;
	}
	saveList() {
		Zr(ua(), {
			group: this.groupBy,
			sort: this.sortBy
		});
	}
	renderView(e) {
		let t = this.language, n = this.now, r = this.timeZone, i = this.names();
		return this.view === "settings" || this.view === "options" ? C`<pulse-settings
        .page=${this.view === "options" ? "options" : "notify"}
        .snapshot=${e}
        .language=${t}
        .timeZone=${r}
        .now=${n}
        .recipients=${this.recipients(e, i)}
        .names=${i}
        @settings-change=${(e) => void this.call({
			type: "pulse/settings",
			settings: e.detail.settings
		})}
        @test=${() => void this.onTest()}
        @summary=${() => void this.onSummary()}
        @show-devices=${(e) => {
			this.filter = e.detail.filter, this.go("devices");
		}}
        @manual-add-open=${() => void this.onAddOpen()}
        @battery-notes-import=${(e) => void this.onNotesImport(e.detail.overwrite)}
        @manual-remove=${(e) => void this.onManualRemove(e.detail.id, e.detail.name)}
      ></pulse-settings>` : this.view === "devices" ? C`<pulse-devices
        .devices=${e.devices}
        .language=${t}
        .timeZone=${r}
        .timeFormat=${this.timeFormat}
        .now=${n}
        .start=${e.strip_start}
        .days=${e.strip_days}
        .dayStarts=${this.dayStarts(e)}
        .bucketHours=${e.bucket_hours}
        .noData=${this.spans(e.no_data)}
        .readonly=${this.readonly}
        .groupBy=${this.groupBy}
        .sortBy=${this.sortBy}
        .filter=${this.filter}
        .dueIds=${this.dueIds(e)}
        @group-change=${(e) => {
			this.groupBy = e.detail.group, this.saveList();
		}}
        @filter-clear=${() => {
			this.filter = null;
		}}
        @sort-change=${(e) => {
			this.sortBy = e.detail.sort, this.saveList();
		}}
        @filter-change=${(e) => {
			this.filter = e.detail.filter;
		}}
      ></pulse-devices>` : C`<pulse-overview
      .snapshot=${e}
      .language=${t}
      .timeZone=${r}
      .timeFormat=${this.timeFormat}
      .now=${n}
      .dayStarts=${this.dayStarts(e)}
      .noData=${this.spans(e.no_data)}
      .recipients=${this.recipients(e, i)}
      .readonly=${this.readonly}
      @show-devices=${(e) => {
			this.filter = e.detail.filter, this.go("devices");
		}}
      @show-settings=${() => this.go("settings")}
    ></pulse-overview>`;
	}
	renderContent() {
		let e = this.language, t = this.snapshot, n = this.error ? C`<ha-alert alert-type="warning" title=${this.error}>${N(e, "connection_lost")}</ha-alert>` : E;
		return t ? t.loaded === !1 ? C`${n}<ha-alert alert-type="info">${N(e, "not_loaded")}</ha-alert>` : C`${n}${this.renderPause(t)}${this.renderView(t)}` : this.error ? n : C`<p class="muted center">${N(e, "loading")}</p>`;
	}
	renderPause(e) {
		let t = e.pause;
		if (!t) return E;
		let n = this.language;
		return C`<ha-alert class="pause" alert-type="info" title=${t.until ? N(n, "pause_until", { when: U(n, t.until, e.now, this.timeZone, this.timeFormat) }) : N(n, "pause_open")}>
      ${N(n, "pause_text")}
      ${this.readonly ? E : C`<ha-button slot="action" appearance="plain" @click=${() => void this.call({
			type: "pulse/pause",
			resume: !0
		}, N(n, "pause_resumed"))}
              >${N(n, "pause_resume")}</ha-button
            >`}
    </ha-alert>`;
	}
	render() {
		let e = this.loaded(), t = this.language, n = e?.devices.find((e) => e.id === this.openId) ?? null;
		return C`
      <div class="toolbar">
        ${Le(this.hass, this.narrow) ? C`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>` : E}
        <div class="toolbar-title">${N(t, "title")}</div>
        <ha-dropdown placement="bottom-end" @wa-select=${(e) => this.onMenu(e)}>
          <ha-icon-button slot="trigger" .label=${N(t, "more")}>
            <ha-icon icon="mdi:dots-vertical"></ha-icon>
          </ha-icon-button>
          ${this.readonly || this.view === "settings" ? E : C`<ha-dropdown-item value="summary"><ha-icon slot="icon" icon="mdi:text-box-outline"></ha-icon>${N(t, "summary_now")}</ha-dropdown-item>`}
          <ha-dropdown-item value="welcome"><ha-icon slot="icon" icon="mdi:hand-wave-outline"></ha-icon>${N(t, "show_welcome")}</ha-dropdown-item>
          ${this.readonly || !e ? E : e.pause ? C`<ha-dropdown-item value="resume"><ha-icon slot="icon" icon="mdi:play-circle-outline"></ha-icon>${N(t, "pause_resume")}</ha-dropdown-item>` : jr.map((e) => C`<ha-dropdown-item value=${`pause:${e.hours ?? "open"}`}><ha-icon slot="icon" icon="mdi:pause-circle-outline"></ha-icon>${N(t, e.label)}</ha-dropdown-item>`)}
          ${this.readonly || !e || e.pause ? E : C`<ha-dropdown-item value="pause:date"><ha-icon slot="icon" icon="mdi:calendar-clock-outline"></ha-icon>${N(t, "pause_date_menu")}</ha-dropdown-item>`}
          ${this.readonly ? E : C`<ha-dropdown-item value="integration"><ha-icon slot="icon" icon="mdi:cog-outline"></ha-icon>${N(t, "open_integration")}</ha-dropdown-item>`}
        </ha-dropdown>
      </div>
      <main
        @open=${(e) => {
			this.openId = e.detail.id;
		}}
        @replaced=${(e) => void this.onReplaced(e.detail.id)}
        @batch-open=${(e) => this.onBatchOpen(e.detail.mode, e.detail.ids)}
        @change-open=${(e) => this.onChangeOpen(e.detail.id, e.detail.at)}
        @stock-open=${() => {
			this.readonly || (this.stockOpen = !0);
		}}
        @power-switch-open=${(e) => void this.onPowerOpen(e.detail.id)}
        @season=${(e) => void this.call({
			type: "pulse/season",
			device_id: e.detail.id,
			off: e.detail.off
		}, N(t, e.detail.off ? "season_off_done" : "season_on_done"))}
        @later=${(e) => {
			let n = tn(e.detail.choice);
			n && this.call({
				type: "pulse/snooze",
				device_id: e.detail.id,
				hours: n.hours
			}, N(t, n.done));
		}}
        @snooze-cancel=${(e) => void this.call({
			type: "pulse/snooze",
			device_id: e.detail.id,
			hours: 0
		}, N(t, "snooze_cancelled"))}
        @device-change=${(e) => this.onDeviceChange(e.detail.id, e.detail.changes)}
        @enable-z2m=${() => {
			this.readonly || (this.confirmZigbee = !0);
		}}
        @enable-z2m-health=${() => {
			this.readonly || (this.confirmHealth = !0);
		}}
        @partner-dismiss=${(e) => this.onPartnerDismiss(e.detail.id, e.detail.partner)}
      >
        ${this.renderHead()} ${this.renderContent()}
        <p class="version muted">${N(t, "version", { version: "26.12.16" })}</p>
        ${e ? C`<pulse-device-sheet
                  .open=${n !== null}
                  .device=${n}
                  .devices=${this.watched(e.devices)}
                  .language=${t}
                  .timeZone=${this.timeZone}
                  .timeFormat=${this.timeFormat}
                  .now=${this.now}
                  .stripStart=${e.strip_start}
                  .stripDays=${e.strip_days}
                  .dayStarts=${this.dayStarts(e)}
                  .bucketHours=${e.bucket_hours}
                  .fetchHeartbeat=${this.fetchHeartbeat}
                  .fetchTimes=${this.fetchTimes}
                  .batteryTypes=${e.battery_types}
                  .chemistries=${e.chemistries}
                  .noData=${this.spans(e.no_data)}
                  .readonly=${this.readonly}
                  @sheet-closed=${() => {
			this.openId = null, location.search.includes("device=") && Re(location.pathname, !0);
		}}
                ></pulse-device-sheet>
                <pulse-welcome
                  .mode=${this.welcome}
                  .language=${t}
                  .version=${"26.12.16"}
                  .zigbee=${this.zigbeeOffer(e)}
                  @closed=${() => this.welcomeDone()}
                  @enable-z2m=${() => {
			this.confirmZigbee = !0;
		}}
                ></pulse-welcome>
                <pulse-sheet
                  no-close
                  .open=${this.confirmZigbee}
                  .heading=${N(t, "zigbee_confirm_title")}
                  .language=${t}
                  @closed=${() => {
			this.confirmZigbee = !1;
		}}
                >
                  <p class="confirm-text">${N(t, "zigbee_confirm_text")}</p>
                  <p class="confirm-text">${N(t, "zigbee_confirm_side")}</p>
                  <button slot="footer" class="pbtn" type="button" @click=${() => {
			this.confirmZigbee = !1;
		}}>${N(t, "cancel")}</button>
                  <button slot="footer" class="pbtn primary" type="button" @click=${() => void this.onConfirmZigbee()}>
                    ${N(t, "zigbee_confirm_go")}
                  </button>
                </pulse-sheet>
                <pulse-sheet
                  no-close
                  .open=${this.confirmHealth}
                  .heading=${N(t, "health_confirm_title")}
                  .language=${t}
                  @closed=${() => {
			this.confirmHealth = !1;
		}}
                >
                  <p class="confirm-text">${N(t, "health_confirm_text")}</p>
                  <p class="confirm-text">${N(t, "health_confirm_side")}</p>
                  <button slot="footer" class="pbtn" type="button" @click=${() => {
			this.confirmHealth = !1;
		}}>${N(t, "cancel")}</button>
                  <button slot="footer" class="pbtn primary" type="button" @click=${() => void this.onConfirmHealth()}>
                    ${N(t, "zigbee_confirm_go")}
                  </button>
                </pulse-sheet>
                <pulse-sheet
                  .open=${this.pauseDate !== null}
                  .heading=${N(t, "pause_date_title")}
                  .language=${t}
                  @closed=${() => {
			this.pauseDate = null;
		}}
                >
                  <label class="date-row">
                    <span>${N(t, "pause_date_label")}</span>
                    <input
                      class="date"
                      type="date"
                      .value=${this.pauseDate ?? ""}
                      min=${K(this.now + 86400, this.timeZone)}
                      max=${Gr(this.now, this.timeZone)}
                      @input=${(e) => {
			e.target instanceof HTMLInputElement && (this.pauseDate = e.target.value);
		}}
                    />
                  </label>
                  <p class="confirm-text">${N(t, "pause_date_hint")}</p>
                  <button slot="footer" class="pbtn" type="button" @click=${() => {
			this.pauseDate = null;
		}}>${N(t, "cancel")}</button>
                  <button
                    slot="footer"
                    class="pbtn primary"
                    type="button"
                    ?disabled=${this.pauseDate === null || Wr(this.pauseDate, this.now, this.timeZone) === null}
                    @click=${() => void this.onPauseDate()}
                  >${N(t, "pause_date_go")}</button>
                </pulse-sheet>
                <pulse-batch-sheet
                  .open=${this.batch.open}
                  .mode=${this.batch.mode}
                  .preselect=${this.batch.ids}
                  .devices=${e.devices}
                  .language=${t}
                  .timeZone=${this.timeZone}
                  .now=${this.now}
                  .batteryTypes=${e.battery_types}
                  .chemistries=${e.chemistries}
                  @replaced-many=${(e) => void this.onReplacedMany(e.detail.ids, e.detail.at)}
                  @flags-many=${(e) => void this.onFlagsMany(e.detail.ids, e.detail.changes)}
                  @battery-many=${(e) => void this.onBatteryMany(e.detail.ids, e.detail.changes)}
                  @closed=${() => {
			this.batch = {
				...this.batch,
				open: !1
			};
		}}
                ></pulse-batch-sheet>
                <pulse-change-sheet
                  .open=${this.change.open}
                  .name=${e.devices.find((e) => e.id === this.change.id)?.name ?? ""}
                  .at=${this.change.at}
                  .language=${t}
                  .timeZone=${this.timeZone}
                  .now=${this.now}
                  @change-move=${(e) => void this.onChangeEdit(!1, e.detail.at)}
                  @change-remove=${() => void this.onChangeEdit(!0)}
                  @closed=${() => this.onChangeClosed()}
                ></pulse-change-sheet>
                <pulse-switch-sheet
                  .open=${this.powerFor !== null}
                  .language=${t}
                  .current=${e.devices.find((e) => e.id === this.powerFor)?.power_switch ?? null}
                  .choices=${this.powerChoices}
                  @pick=${(e) => void this.onPowerPick(e.detail.entity)}
                  @closed=${() => {
			this.powerFor = null;
		}}
                ></pulse-switch-sheet>
                <pulse-stock-sheet
                  .open=${this.stockOpen}
                  .language=${t}
                  .rows=${e.stock ?? []}
                  .types=${e.battery_types}
                  .devices=${e.devices}
                  @device=${(e) => {
			this.stockOpen = !1, this.openId = e.detail.id;
		}}
                  @stock=${(e) => void this.call({
			type: "pulse/stock",
			...e.detail
		})}
                  @closed=${() => {
			this.stockOpen = !1;
		}}
                ></pulse-stock-sheet>
                <pulse-add-sheet
                  .open=${this.addOpen}
                  .language=${t}
                  .candidates=${this.candidates}
                  @add=${(e) => void this.onManualAdd(e.detail.id)}
                  @closed=${() => {
			this.addOpen = !1;
		}}
                ></pulse-add-sheet>` : E}
      </main>
    `;
	}
	static {
		this.styles = [
			q,
			J,
			o`
      :host {
        display: block;
        min-height: 100%;
        /* System font (SF on Apple devices), otherwise HA's font */
        font-family: -apple-system, BlinkMacSystemFont, 'SF Pro Text', var(--ha-font-family-body, Roboto), system-ui, sans-serif;
        -webkit-font-smoothing: antialiased;
        background: var(--primary-background-color);
        color: var(--primary-text-color);
        /* One accent colour: HA's switches, focus and selection in the panel are Pulse violet too */
        --primary-color: var(--pu-accent);
        --accent-color: var(--pu-accent);
        --ha-switch-checked-background-color: var(--pu-accent);
        --ha-switch-checked-background-color-hover: var(--pu-accent-hi);
        --ha-switch-checked-border-color: var(--pu-accent);
        --ha-switch-checked-border-color-hover: var(--pu-accent-hi);
        --ha-color-fill-primary-normal-resting: color-mix(in srgb, var(--pu-accent) 12%, transparent);
        --ha-switch-checked-thumb-background-color: #fff;
        --ha-switch-checked-thumb-background-color-hover: #fff;
        /* Off state to match the iOS "on": white knob on a light track, no border */
        --ha-switch-thumb-background-color: #fff;
        --ha-switch-thumb-background-color-hover: #fff;
        --ha-switch-background-color: color-mix(in srgb, var(--primary-text-color) 16%, transparent);
        --ha-switch-background-color-hover: color-mix(in srgb, var(--primary-text-color) 20%, transparent);
        --ha-switch-border-color: transparent;
        --ha-switch-border-color-hover: transparent;
      }
      /* Dark: a deep stage (only within Pulse) so the bars glow; sheet and active segment one step
         lighter than the page (iOS "elevated") */
      :host([dark]) {
        background: var(--pulse-dark-background, #050507);
        --pulse-raised: color-mix(in srgb, var(--card-background-color, #1c1c1c) 82%, white);
        --pulse-sheet-bg: color-mix(in srgb, var(--card-background-color, #1c1c1c) 94%, white);
        --pulse-sheet-card: color-mix(in srgb, var(--card-background-color, #1c1c1c) 84%, white);
        --pulse-sheet-edge: rgba(255, 255, 255, 0.08);
        --pulse-grab: rgba(255, 255, 255, 0.35);
        /* In the dark the rhythm bars glow in their status colour like an ECG */
        --pulse-glow-strength: 55%;
        /* Light #8b7cff only for bars and text on black; button surfaces darker (white ≥ 4.5:1) */
        --pulse-accent-default: #8b7cff;
        --pulse-accent-hi-default: #c4bcff;
        --pulse-accent-fill-default: #6f5cff;
        --pulse-warn-text: color-mix(in srgb, var(--pu-warn) 70%, var(--primary-text-color));
        --pulse-grad-text: linear-gradient(90deg, var(--pu-accent), var(--pu-accent-hi));
      }
      .date-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: var(--pu-sp-12);
        margin: 0 0 var(--pu-sp-12);
      }
      .date {
        min-height: max(36px, var(--pu-hit));
        padding: 0 8px;
        border: 0;
        border-radius: 8px;
        background: var(--pu-fill);
        color: var(--primary-text-color);
        font: inherit;
        color-scheme: light dark;
      }
      .date:focus-visible {
        outline: 2px solid var(--pu-accent);
        outline-offset: 2px;
      }
      .confirm-text {
        margin: 0 0 var(--pu-sp-12);
        line-height: 1.5;
        color: var(--pu-muted);
      }
      /* HA app bar as on HA's own pages (and FLODE) */
      .toolbar {
        position: sticky;
        top: 0;
        z-index: 2;
        display: flex;
        align-items: center;
        gap: 4px;
        height: var(--header-height, 56px);
        padding: 0 12px;
        box-sizing: border-box;
        font-family: var(--ha-font-family-body, Roboto, sans-serif);
        background: var(--app-header-background-color, var(--primary-background-color));
        color: var(--app-header-text-color, var(--primary-text-color));
        border-bottom: var(--app-header-border-bottom, 1px solid var(--divider-color));
      }
      .toolbar-title {
        flex: 1;
        margin-inline-start: 8px;
        font-size: 20px;
      }
      main {
        box-sizing: border-box;
        display: flex;
        flex-direction: column;
        gap: var(--pu-sp-24);
        max-width: 1280px;
        margin: 0 auto;
        padding: var(--pu-sp-24) clamp(16px, 4vw, 56px) var(--pu-sp-48);
      }
      .head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: var(--pu-fs-17);
        font-weight: 700;
        letter-spacing: -0.01em;
      }
      .brand pulse-mark {
        width: 28px;
        height: 28px;
      }
      .center {
        padding: 48px 0;
        text-align: center;
      }
      .version {
        margin: 8px 0 0;
        font-size: var(--pu-fs-11);
        text-align: center;
      }
      .head pulse-segmented {
        min-width: 0;
      }
      /* Phone: no second "Pulse" title (the app bar shows it), tabs on the left over the full width;
         in the dark the app bar blends into the stage */
      @media (max-width: 600px) {
        main {
          padding-top: var(--pu-sp-16);
          gap: var(--pu-sp-16);
        }
        .brand {
          display: none;
        }
        .head {
          justify-content: flex-start;
        }
        .head pulse-segmented {
          flex: 1;
        }
        :host([dark]) .toolbar {
          background: var(--pulse-dark-background, #050507);
        }
      }
    `
		];
	}
};
j("pulse-panel", pa);
export { pa as PulsePanel };
