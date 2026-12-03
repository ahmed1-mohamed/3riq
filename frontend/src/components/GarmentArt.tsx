import type { Product } from "@/lib/types";

const HEX: Record<string, string> = {
  black: "#1b1a17", sand: "#cdbea3", olive: "#5d5f45", charcoal: "#3d3e40", bone: "#e8e2d4", white: "#efece4", navy: "#232b3a",
};
export const colorHex = (name: string) => HEX[name.toLowerCase()] ?? "#8a8374";

export type Kind = "hoodie" | "oversized" | "zip" | "pants";
export function kindOf(p: Pick<Product, "slug" | "category">): Kind {
  if (p.slug.includes("oversized")) return "oversized";
  if (p.slug.includes("zip")) return "zip";
  if (p.category === "sweatpants" || p.slug.includes("pants")) return "pants";
  return "hoodie";
}

/** Flat studio-style garment drawing. Used until real product photos are uploaded. */
export function GarmentArt({ kind, color, className = "" }: { kind: Kind; color: string; className?: string }) {
  const fill = colorHex(color);
  const light = ["sand", "bone", "white"].includes(color.toLowerCase());
  const line = light ? "rgba(20,19,15,.28)" : "rgba(255,255,255,.14)";
  const string = light ? "#14130f" : "#e8e2d4";
  return (
    <svg viewBox="0 0 400 480" className={className} role="img" aria-label={`${color} ${kind}`}>
      <ellipse cx="200" cy="448" rx="120" ry="9" fill="#14130f" opacity=".1" />
      {kind === "pants" ? (
        <g>
          <path d="M134 78 L200 78 L202 160 L184 436 Q162 444 142 438 L128 250 Q124 160 134 78Z" fill={fill} />
          <path d="M266 78 L200 78 L198 160 L216 436 Q238 444 258 438 L272 250 Q276 160 266 78Z" fill={fill} />
          <path d="M138 40 L262 40 L266 80 L134 80Z" fill={fill} />
          <path d="M138 40 L262 40 L266 80 L134 80Z" fill="#000" opacity=".12" />
          <path d="M142 408 Q163 416 184 408 L184 436 Q162 444 142 438Z M258 408 Q237 416 216 408 L216 436 Q238 444 258 438Z" fill="#000" opacity=".16" />
          <path d="M200 80 L200 170" stroke={line} strokeWidth="2" />
          <path d="M190 62 Q186 92 183 116 M210 62 Q214 92 217 116" stroke={string} strokeWidth="3.5" strokeLinecap="round" fill="none" />
          <path d="M160 200 Q150 300 156 400 M240 200 Q250 300 244 400" stroke={line} strokeWidth="1.5" fill="none" />
        </g>
      ) : (
        <g transform={kind === "oversized" ? "translate(200 0) scale(1.14 1) translate(-200 0)" : undefined}>
          <path d="M128 128 L72 330 Q70 342 82 346 L112 352 Q124 354 128 342 L158 200Z" fill={fill} />
          <path d="M272 128 L328 330 Q330 342 318 346 L288 352 Q276 354 272 342 L242 200Z" fill={fill} />
          <path d="M76 322 L120 334 M324 322 L280 334" stroke={line} strokeWidth="2" />
          <path d="M150 112 L128 128 L118 400 Q200 410 282 400 L272 128 L250 112 Q200 140 150 112Z" fill={fill} />
          <path d="M118 384 Q200 394 282 384 L282 402 Q200 412 118 402Z" fill="#000" opacity=".14" />
          <path d="M148 116 Q140 44 200 40 Q260 44 252 116 Q200 152 148 116Z" fill={fill} />
          <path d="M148 116 Q140 44 200 40 Q260 44 252 116 Q200 152 148 116Z" fill="#fff" opacity=".04" />
          <path d="M166 110 Q164 66 200 62 Q236 66 234 110 Q200 138 166 110Z" fill="#000" opacity=".4" />
          {kind === "zip" ? (
            <g>
              <path d="M200 134 L200 402" stroke={line} strokeWidth="2" />
              <path d="M200 134 L200 402" stroke={string} strokeWidth="1.2" strokeDasharray="2 4" opacity=".6" />
              <rect x="196" y="140" width="8" height="18" rx="2" fill={string} opacity=".8" />
              <path d="M140 330 L142 372 M260 330 L258 372" stroke={line} strokeWidth="2" />
            </g>
          ) : (
            <g>
              <path d="M146 300 L254 300 L272 372 Q200 380 128 372Z" fill="none" stroke={line} strokeWidth="2" />
              <path d="M184 136 L182 198 M216 136 L218 192" stroke={string} strokeWidth="3.5" strokeLinecap="round" />
            </g>
          )}
          <path d="M160 190 Q150 260 154 340 M240 190 Q250 260 246 340" stroke={line} strokeWidth="1.5" fill="none" opacity=".6" />
        </g>
      )}
    </svg>
  );
}

export function ProductArt({ product, color, className, index = 0 }: { product: Product; color?: string; className?: string; index?: number }) {
  const img = product.images[index] ?? product.images[0];
  const c = color ?? product.variants[0]?.color ?? "Black";
  if (img && (img.startsWith("http") || img.startsWith("/"))) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={img} alt={product.name} className={`object-cover ${className ?? ""}`} loading="lazy" />;
  }
  return <GarmentArt kind={kindOf(product)} color={c} className={className} />;
}
