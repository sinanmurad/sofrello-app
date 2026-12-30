import AppKit
import Foundation
var out:[[String:Any]]=[]
for f in CommandLine.arguments.dropFirst(){
  guard let d=NSImage(contentsOfFile:f),let c=d.cgImage(forProposedRect:nil,context:nil,hints:nil) else{print("acilamadi",f);continue}
  let t=Date();let l=ReceiptReader.read(c);out.append(["f":(f as NSString).lastPathComponent,"w":c.width,"h":c.height,"s":Date().timeIntervalSince(t),"l":l])
}
print("OCRJSON"+(try! JSONSerialization.data(withJSONObject:out)).base64EncodedString())
