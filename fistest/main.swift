import AppKit
import Foundation
setbuf(stdout,nil)
for f in CommandLine.arguments.dropFirst(){
  guard let d=NSImage(contentsOfFile:f),let c=d.cgImage(forProposedRect:nil,context:nil,hints:nil) else{print("acilamadi",f);continue}
  let t=Date();let l=ReceiptReader.read(c)
  print("OCRJSON"+(try! JSONSerialization.data(withJSONObject:["f":(f as NSString).lastPathComponent,"w":c.width,"h":c.height,"s":Date().timeIntervalSince(t),"l":l] as [String:Any])).base64EncodedString())
}
