import React from "react";

// src/img/views/AdventureParts.tsx
const ink = "#26252a";
function Portrait({ name, url, size = 68 }) {
	const style = {
		width: size,
		height: size,
		borderRadius: "50%",
		background: "#fff4ce",
		border: "2px solid #ebc36a",
		flexShrink: 0,
		color: "#493c28",
		display: "grid",
		placeItems: "center"
	};
	return url ? /* @__PURE__ */ React.createElement("img", {
		src: url,
		alt: name,
		style: {
			...style,
			objectFit: "cover"
		}
	}) : /* @__PURE__ */ React.createElement("span", { style }, Array.from(name)[0] || "?");
}
function IdentityBar({ user, children }) {
	return /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: {
			background: "linear-gradient(115deg,#26252a 0 51%,#37353a 51%)",
			color: "#fff8e7",
			padding: "23px 28px",
			gap: 20
		}
	}, /* @__PURE__ */ React.createElement(Portrait, {
		name: user.userName,
		url: user.userAvatar,
		size: 84
	}), /* @__PURE__ */ React.createElement("div", { style: {
		flex: 1,
		minWidth: 0,
		overflowWrap: "anywhere"
	} }, /* @__PURE__ */ React.createElement("b", null, user.userName), " ", /* @__PURE__ */ React.createElement("span", { style: { color: "#ffd469" } }, "Lv. ", user.userLevel), /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 18,
		color: "#e1dacb"
	} }, "UID ", user.userUid)), children);
}
function Stats({ items }) {
	return /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: { gap: 10 }
	}, items.map(([key, value]) => /* @__PURE__ */ React.createElement("div", {
		key,
		style: {
			flex: 1,
			textAlign: "center",
			minWidth: 105,
			whiteSpace: "nowrap"
		}
	}, /* @__PURE__ */ React.createElement("div", { style: { fontSize: 18 } }, key), /* @__PURE__ */ React.createElement("b", { style: { fontSize: 28 } }, value))));
}
function Team({ side, reverse }) {
	const style = { flexDirection: reverse ? "row-reverse" : "row" };
	return /* @__PURE__ */ React.createElement("div", { style: { width: 348 } }, /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style
	}, /* @__PURE__ */ React.createElement(Portrait, {
		name: side.name,
		url: side.avatar,
		size: 52
	}), /* @__PURE__ */ React.createElement("b", { style: { overflowWrap: "anywhere" } }, side.name)), /* @__PURE__ */ React.createElement("div", {
		className: "row",
		style: {
			...style,
			gap: 6,
			marginTop: 9,
			flexWrap: "wrap"
		}
	}, side.pets.length ? side.pets.map((p, i) => /* @__PURE__ */ React.createElement(Portrait, {
		key: i,
		name: p.name,
		url: p.icon,
		size: 49
	})) : /* @__PURE__ */ React.createElement("span", { className: "note" }, "暂无阵容")));
}
function Duel({ left, right, won, result, stamp }) {
	return /* @__PURE__ */ React.createElement("div", {
		className: "line",
		style: {
			justifyContent: "space-between",
			gap: 6
		}
	}, /* @__PURE__ */ React.createElement(Team, {
		side: left,
		reverse: false
	}), /* @__PURE__ */ React.createElement("div", { style: {
		textAlign: "center",
		width: 130
	} }, /* @__PURE__ */ React.createElement("b", { style: {
		display: "block",
		background: won ? "#ffcd51" : ink,
		color: won ? ink : "#fff7e2",
		padding: "5px 8px",
		transform: "rotate(-4deg)",
		clipPath: "polygon(0 0,100% 0,94% 50%,100% 100%,0 100%,6% 50%)"
	} }, result), stamp && /* @__PURE__ */ React.createElement("div", { style: {
		fontSize: 16,
		marginTop: 8,
		whiteSpace: "pre-line"
	} }, stamp)), /* @__PURE__ */ React.createElement(Team, {
		side: right,
		reverse: true
	}));
}
function Empty({ children }) {
	return /* @__PURE__ */ React.createElement("div", {
		className: "note",
		style: {
			textAlign: "center",
			padding: 26
		}
	}, children);
}

export { Duel, Empty, IdentityBar, Portrait, Stats };