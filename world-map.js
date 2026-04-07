import DottedMap from "https://cdn.jsdelivr.net/npm/dotted-map@3.1.0/+esm";

const SVG_NS = "http://www.w3.org/2000/svg";
let mapIdCounter = 0;

function projectPoint(lat, lng) {
  const x = (lng + 180) * (800 / 360);
  const y = (90 - lat) * (400 / 180);
  return { x, y };
}

function createCurvedPath(start, end) {
  const midX = (start.x + end.x) / 2;
  const midY = Math.min(start.y, end.y) - 50;
  return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
}

function createSvgNode(tag, attrs = {}) {
  const node = document.createElementNS(SVG_NS, tag);
  Object.entries(attrs).forEach(([key, value]) => {
    node.setAttribute(key, String(value));
  });
  return node;
}

function addPulseCircle(group, x, y, lineColor) {
  const staticCircle = createSvgNode("circle", {
    cx: x,
    cy: y,
    r: 2,
    fill: lineColor,
  });
  group.appendChild(staticCircle);

  const pulseCircle = createSvgNode("circle", {
    cx: x,
    cy: y,
    r: 2,
    fill: lineColor,
    opacity: 0.5,
  });

  const animateRadius = createSvgNode("animate", {
    attributeName: "r",
    from: 2,
    to: 8,
    dur: "1.5s",
    begin: "0s",
    repeatCount: "indefinite",
  });
  pulseCircle.appendChild(animateRadius);

  const animateOpacity = createSvgNode("animate", {
    attributeName: "opacity",
    from: 0.5,
    to: 0,
    dur: "1.5s",
    begin: "0s",
    repeatCount: "indefinite",
  });
  pulseCircle.appendChild(animateOpacity);

  group.appendChild(pulseCircle);
}

export function renderWorldMap(
  container,
  {
    dots = [],
    lineColor = "#0ea5e9",
    theme = "dark",
    mapDotColorDark = "#FFFFFF40",
    mapDotColorLight = "#00000040",
  } = {},
) {
  if (!(container instanceof HTMLElement)) {
    throw new Error("renderWorldMap: container must be an HTMLElement.");
  }

  const map = new DottedMap({ height: 100, grid: "diagonal" });
  const isDarkTheme = theme === "dark";
  const svgMap = map.getSVG({
    radius: 0.22,
    color: isDarkTheme ? mapDotColorDark : mapDotColorLight,
    shape: "circle",
    backgroundColor: isDarkTheme ? "black" : "white",
  });

  container.innerHTML = "";

  const wrapper = document.createElement("div");
  wrapper.className = "world-map";
  if (!isDarkTheme) {
    wrapper.style.background = "#fff";
  }

  const bgImage = document.createElement("img");
  bgImage.className = "world-map-bg";
  bgImage.alt = "World map";
  bgImage.draggable = false;
  bgImage.width = 1056;
  bgImage.height = 495;
  bgImage.src = `data:image/svg+xml;utf8,${encodeURIComponent(svgMap)}`;

  const svg = createSvgNode("svg", {
    viewBox: "0 0 800 400",
    class: "world-map-overlay",
    "aria-hidden": "true",
  });

  const defs = createSvgNode("defs");
  const gradientId = `path-gradient-${mapIdCounter++}`;
  const gradient = createSvgNode("linearGradient", {
    id: gradientId,
    x1: "0%",
    y1: "0%",
    x2: "100%",
    y2: "0%",
  });

  gradient.appendChild(
    createSvgNode("stop", {
      offset: "0%",
      "stop-color": "white",
      "stop-opacity": "0",
    }),
  );
  gradient.appendChild(
    createSvgNode("stop", {
      offset: "5%",
      "stop-color": lineColor,
      "stop-opacity": "1",
    }),
  );
  gradient.appendChild(
    createSvgNode("stop", {
      offset: "95%",
      "stop-color": lineColor,
      "stop-opacity": "1",
    }),
  );
  gradient.appendChild(
    createSvgNode("stop", {
      offset: "100%",
      "stop-color": "white",
      "stop-opacity": "0",
    }),
  );

  defs.appendChild(gradient);
  svg.appendChild(defs);

  dots.forEach((dot, index) => {
    const start = projectPoint(dot.start.lat, dot.start.lng);
    const end = projectPoint(dot.end.lat, dot.end.lng);

    const path = createSvgNode("path", {
      d: createCurvedPath(start, end),
      fill: "none",
      stroke: `url(#${gradientId})`,
      "stroke-width": 1,
      class: "world-map-arc",
    });
    path.style.animationDelay = `${0.5 * index}s`;
    svg.appendChild(path);

    const pathLength = path.getTotalLength();
    path.style.strokeDasharray = `${pathLength}`;
    path.style.strokeDashoffset = `${pathLength}`;
    path.style.setProperty("--arc-length", `${pathLength}`);

    const startGroup = createSvgNode("g");
    addPulseCircle(startGroup, start.x, start.y, lineColor);
    svg.appendChild(startGroup);

    const endGroup = createSvgNode("g");
    addPulseCircle(endGroup, end.x, end.y, lineColor);
    svg.appendChild(endGroup);
  });

  wrapper.appendChild(bgImage);
  wrapper.appendChild(svg);
  container.appendChild(wrapper);
}
