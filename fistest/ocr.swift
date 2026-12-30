import Vision
import AppKit
import Foundation
var out:[[String:Any]]=[]
for f in CommandLine.arguments.dropFirst(){
  guard let d=NSImage(contentsOfFile:f),let c=d.cgImage(forProposedRect:nil,context:nil,hints:nil) else{print("acilamadi",f);continue}
  let r=VNRecognizeTextRequest();r.recognitionLevel = .accurate;r.usesLanguageCorrection=false;r.recognitionLanguages=["en-US"]
  let t=Date();try? VNImageRequestHandler(cgImage:c,options:[:]).perform([r])
  let l=(r.results ?? []).compactMap{o->[Any]? in guard let s=o.topCandidates(1).first else{return nil};let q=[o.topLeft,o.topRight,o.bottomLeft,o.bottomRight].flatMap{[Double($0.x),1-Double($0.y)]};return [s.string,Double(s.confidence)]+q}
  out.append(["f":f,"w":c.width,"h":c.height,"s":Date().timeIntervalSince(t),"l":l])
}
print("OCRJSON"+String(data:try! JSONSerialization.data(withJSONObject:out).base64EncodedData(),encoding:.utf8)!)
