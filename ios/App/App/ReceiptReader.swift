import CoreGraphics
import Foundation
import Vision

/// Reads the text of a receipt photo on the device. Nothing leaves the phone.
public enum ReceiptReader {
    public struct Piece { var s: String; var c: Float; var x0, x1, y, h, yl, yr, edge: CGFloat }

    static func scan(_ cg: CGImage) -> [VNRecognizedTextObservation] {
        let r = VNRecognizeTextRequest()
        r.recognitionLevel = .accurate
        r.usesLanguageCorrection = false
        r.recognitionLanguages = ["en-US"]
        try? VNImageRequestHandler(cgImage: cg, options: [:]).perform([r])
        return r.results ?? []
    }

    static func draw(_ w: CGFloat, _ h: CGFloat, _ f: (CGContext) -> Void) -> CGImage? {
        guard w >= 1, h >= 1, let c = CGContext(data: nil, width: Int(w), height: Int(h), bitsPerComponent: 8, bytesPerRow: 0, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else { return nil }
        c.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1)); c.fill(CGRect(x: 0, y: 0, width: w, height: h))
        c.interpolationQuality = .high; f(c); return c.makeImage()
    }

    static func resize(_ cg: CGImage, _ k: CGFloat) -> CGImage {
        let w = CGFloat(cg.width) * k, h = CGFloat(cg.height) * k
        return draw(w, h) { $0.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h)) } ?? cg
    }

    /// Turns the picture so that the text lies level.
    static func level(_ cg: CGImage) -> CGImage {
        let k = min(1, 2600 / CGFloat(max(cg.width, cg.height)))
        let small = k < 1 ? resize(cg, k) : cg
        let W = CGFloat(small.width), H = CGFloat(small.height)
        var v: [(CGFloat, CGFloat)] = []
        for o in scan(small) {
            guard let t = o.topCandidates(1).first, t.string.count > 5 else { continue }
            let dx = (o.topRight.x - o.topLeft.x) * W, dy = (o.topRight.y - o.topLeft.y) * H
            v.append((atan2(dy, dx), hypot(dx, dy)))
        }
        guard !v.isEmpty else { return cg }
        // quarter turn by majority, then the median of the small rest
        var votes: [Int: CGFloat] = [:]
        for (a, w) in v { votes[(Int((a / (.pi / 2)).rounded()) + 4) % 4, default: 0] += w }
        let q = votes.max { $0.value < $1.value }!.key, base = CGFloat(q) * .pi / 2
        let rest = v.map { atan2(sin($0.0 - base), cos($0.0 - base)) }.filter { abs($0) < 0.5 }.sorted()
        var a = rest.isEmpty ? 0 : rest[rest.count / 2]
        if abs(a) < 0.004 { a = 0 }
        let t = base + a
        if q == 0 && a == 0 { return cg }
        let w = CGFloat(cg.width), h = CGFloat(cg.height)
        let nw = (abs(w * cos(t)) + abs(h * sin(t))).rounded(), nh = (abs(w * sin(t)) + abs(h * cos(t))).rounded()
        return draw(nw, nh) { c in
            c.translateBy(x: nw / 2, y: nh / 2); c.rotate(by: -t); c.translateBy(x: -w / 2, y: -h / 2)
            c.draw(cg, in: CGRect(x: 0, y: 0, width: w, height: h))
        } ?? cg
    }

    static func pieces(_ cg: CGImage, _ dx: CGFloat, _ dy: CGFloat, _ k: CGFloat, _ first: Bool, _ last: Bool) -> [Piece] {
        let W = CGFloat(cg.width), H = CGFloat(cg.height)
        return scan(cg).compactMap { o in
            guard let t = o.topCandidates(1).first else { return nil }
            func p(_ q: CGPoint) -> CGPoint { CGPoint(x: q.x * W / k + dx, y: (1 - q.y) * H / k + dy) }
            let a = p(o.topLeft), b = p(o.topRight), c = p(o.bottomLeft), d = p(o.bottomRight)
            if abs(atan2(b.y - a.y, b.x - a.x)) > 0.6 { return nil }
            let y = (a.y + b.y + c.y + d.y) / 4, up = first ? 1e6 : y - dy, dn = last ? 1e6 : dy + H / k - y
            return Piece(s: t.string, c: t.confidence, x0: min(a.x, c.x), x1: max(b.x, d.x), y: y, h: (c.y - a.y + d.y - b.y) / 2, yl: (a.y + c.y) / 2, yr: (b.y + d.y) / 2, edge: min(up, dn))
        }
    }

    static func tiles(_ cg: CGImage, _ box: CGRect, _ lh: CGFloat, _ px: CGFloat, _ start: CGFloat) -> [Piece] {
        let w = box.width, tile = min(max(w * 0.9, lh * 14), lh * 26), step = tile * 0.7
        let k = min(3, max(0.6, px / lh), 3000 / w)
        var all: [Piece] = [], y = box.minY, n = 0
        while true {
            let end = min(box.maxY, y + (n == 0 ? tile * start : tile)), last = end >= box.maxY - 1
            let r = CGRect(x: box.minX, y: y, width: w, height: end - y).integral
            if let c = cg.cropping(to: r) {
                for p in pieces(resize(c, k), r.minX, r.minY, k, n == 0, last) {
                    var add = true
                    for (i, q) in all.enumerated().reversed() where abs(q.y - p.y) < 0.55 * max(q.h, p.h) {
                        let o = min(q.x1, p.x1) - max(q.x0, p.x0)
                        if o > 0.5 * min(q.x1 - q.x0, p.x1 - p.x0) { if p.edge > q.edge { all.remove(at: i) } else { add = false; break } }
                    }
                    if add { all.append(p) }
                }
            }
            if last { break }
            y = n == 0 ? max(box.minY, end - tile * 0.3) : y + step
            n += 1
        }
        return all
    }

    /// Three separate readings. The app only trusts prices that add up to the printed total.
    public static func read(_ input: CGImage) -> [[[String: Any]]] {
        let cg = level(input), W = CGFloat(cg.width), H = CGFloat(cg.height)
        var first: [Piece] = []
        for m in [3000, 2400, 1800] as [CGFloat] where first.count < 5 {
            let k0 = min(1, m / max(W, H))
            first = pieces(k0 < 1 ? resize(cg, k0) : cg, 0, 0, k0, true, true)
        }
        guard !first.isEmpty else { return [] }
        let xs = first.map(\.x0).sorted(), xe = first.map(\.x1).sorted(), ys = first.map(\.y).sorted()
        let hs = first.map(\.h).sorted(), lh = hs[hs.count / 2]
        let x0 = max(0, xs[xs.count / 50] - 3 * lh), x1 = min(W, xe[xe.count - 1 - xe.count / 50] + 3 * lh)
        let y0 = max(0, ys[0] - 3 * lh), y1 = min(H, ys[ys.count - 1] + 3 * lh)
        let box = CGRect(x: x0, y: y0, width: x1 - x0, height: y1 - y0)
        func n(_ v: CGFloat) -> Double { (Double(v) * 10).rounded() / 10 }
        return [first, tiles(cg, box, lh, 45, 1), tiles(cg, box, lh, 32, 0.6)].map { a in
            a.sorted { $0.y < $1.y }.map { ["s": $0.s, "x0": n($0.x0), "x1": n($0.x1), "y": n($0.y), "h": n($0.h), "yl": n($0.yl), "yr": n($0.yr)] }
        }
    }
}
