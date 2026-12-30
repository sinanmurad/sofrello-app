import Capacitor
import UIKit

/// Passes a chosen photo to the on-device reader and returns the text. The photo is not saved or sent.
@objc(ReceiptPlugin)
public class ReceiptPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "ReceiptPlugin"
    public let jsName = "Receipt"
    public let pluginMethods: [CAPPluginMethod] = [CAPPluginMethod(name: "read", returnType: CAPPluginReturnPromise)]

    @objc func read(_ call: CAPPluginCall) {
        guard let s = call.getString("image"), let d = Data(base64Encoded: s), let i = UIImage(data: d) else { call.reject("image"); return }
        DispatchQueue.global(qos: .userInitiated).async {
            guard let c = ReceiptPlugin.upright(i) else { call.reject("image"); return }
            call.resolve(["passes": ReceiptReader.read(c)])
        }
    }

    static func upright(_ i: UIImage) -> CGImage? {
        let w = i.size.width * i.scale, h = i.size.height * i.scale, k = min(1, 5000 / max(w, h))
        let f = UIGraphicsImageRendererFormat(); f.scale = 1; f.opaque = true
        let z = CGSize(width: w * k, height: h * k)
        return UIGraphicsImageRenderer(size: z, format: f).image { _ in i.draw(in: CGRect(origin: .zero, size: z)) }.cgImage
    }
}
